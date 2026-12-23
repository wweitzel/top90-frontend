import {useCallback, useEffect, useRef, useState} from 'react';
import {ChevronDown, ChevronUp, Funnel, X} from 'react-bootstrap-icons';
import {useOutletContext} from 'react-router-dom';
import Input from '../components/Input';
import Select from '../components/Select';
import Video from '../components/Video';
import {useWindowSize} from '../hooks/useWindowSize';
import {deleteGoal, getGoals, GetGoalsFilter, GetGoalsResponse, Goal} from '../lib/api/goals';
import {Player, searchPlayers, SearchPlayersResponse} from '../lib/api/players';
import {getTeams, GetTeamsResponse} from '../lib/api/teams';

const PAGE_SIZE = 6;

function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedLeagueId, setSelectedLeagueId] = useState<number>();
  const [selectedTeamId, setSelectedTeamId] = useState<number>();
  const [selectedPlayer, setSelectedPlayer] = useState<Player>();
  const [searchInput, setSearchInput] = useState('');
  const [getTeamsResponse, setGetTeamsResponse] = useState<GetTeamsResponse>();
  const [searchPlayersResponse, setSearchPlayersResponse] = useState<SearchPlayersResponse>();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const {isMobile} = useWindowSize();
  const [, setResetFn] = useOutletContext<[Function, React.Dispatch<Function>]>();

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const requestIdRef = useRef(0);
  const inFlightRef = useRef(false);
  const goalsLengthRef = useRef(0);
  const filtersRef = useRef<GetGoalsFilter>({});

  useEffect(() => {
    goalsLengthRef.current = goals.length;
  }, [goals.length]);

  const buildFilter = useCallback(
    (overrides?: Partial<GetGoalsFilter>): GetGoalsFilter => ({
      searchTerm: searchInput,
      leagueId: selectedLeagueId,
      teamId: selectedTeamId,
      playerId: selectedPlayer?.id,
      ...overrides,
    }),
    [searchInput, selectedLeagueId, selectedTeamId, selectedPlayer]
  );

  const fetchGoals = useCallback(async (opts: {reset: boolean; filter?: GetGoalsFilter}) => {
    const {reset, filter} = opts;
    const nextSkip = reset ? 0 : goalsLengthRef.current;
    const activeFilter = filter ?? filtersRef.current;

    const requestId = ++requestIdRef.current;
    inFlightRef.current = true;
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const data: GetGoalsResponse = await getGoals(
        {skip: nextSkip, limit: PAGE_SIZE},
        activeFilter
      );
      if (requestId !== requestIdRef.current) return;

      const newGoals = data?.goals || [];
      setGoals((prev) => {
        const merged = reset ? newGoals : [...prev, ...newGoals];
        const seen = new Set<string>();
        const deduped = merged.filter((g) => {
          const id = String(g.id);
          if (seen.has(id)) return false;
          seen.add(id);
          return true;
        });
        setTotal(data?.total ?? deduped.length);
        setHasMore(deduped.length < (data?.total ?? deduped.length));
        goalsLengthRef.current = deduped.length;
        return deduped;
      });
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setLoadingMore(false);
        inFlightRef.current = false;
      }
    }
  }, []);

  function applyFilter(nextFilter: GetGoalsFilter) {
    filtersRef.current = nextFilter;
    setGoals([]);
    setTotal(0);
    setHasMore(false);
    goalsLengthRef.current = 0;
    fetchGoals({reset: true, filter: nextFilter});
  }

  function reset() {
    const emptyFilter: GetGoalsFilter = {};
    setSelectedLeagueId(undefined);
    setSelectedTeamId(undefined);
    setSelectedPlayer(undefined);
    setSearchInput('');
    applyFilter(emptyFilter);
  }

  useEffect(() => {
    setResetFn(() => () => reset());
    filtersRef.current = {};
    fetchGoals({reset: true, filter: {}});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !loading && !loadingMore && !inFlightRef.current && hasMore) {
          fetchGoals({reset: false});
        }
      },
      {root: null, rootMargin: '400px 0px', threshold: 0}
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchGoals, hasMore, loading, loadingMore]);

  function handleSubmit() {
    const filter = buildFilter();
    applyFilter(filter);
  }

  function handleSelectedLeagueChange(value: string) {
    const nextLeagueId = value && Number(value) ? Number(value) : undefined;
    const nextFilter = buildFilter({leagueId: nextLeagueId});
    setSelectedLeagueId(nextLeagueId);
    applyFilter(nextFilter);
  }

  function handleSelectedTeamChange(value: string) {
    const nextTeamId = value && Number(value) ? Number(value) : undefined;
    const nextFilter = buildFilter({teamId: nextTeamId});
    setSelectedTeamId(nextTeamId);
    applyFilter(nextFilter);
  }

  function handleSelectedPlayerChange(player: Player) {
    const nextPlayer = player?.id ? player : undefined;
    const nextFilter = buildFilter({playerId: nextPlayer?.id});
    setSelectedPlayer(nextPlayer);
    applyFilter(nextFilter);
  }

  function handleTeamSearchInputChange(value: string) {
    getTeams({searchTerm: value}).then((data) => {
      setGetTeamsResponse(data);
    });
  }

  function handlePlayerSearchInputChange(value: string) {
    searchPlayers(value).then((data) => {
      setSearchPlayersResponse(data);
    });
  }

  function handleDeleteGoal(goal: Goal) {
    deleteGoal(goal.id)
      .then((data) => {
        alert('Deleted ' + data.rowsAffected + ' goal(s)');
        setGoals((prev) => {
          const updated = prev.filter((g) => g.id !== goal.id);
          goalsLengthRef.current = updated.length;
          return updated;
        });
        setTotal((t) => Math.max(0, t - 1));
      })
      .catch((error) => {
        const message = error?.response?.data?.message;
        alert(message || error);
      });
  }

  const hasFilters = Boolean(searchInput || selectedLeagueId || selectedTeamId || selectedPlayer);

  return (
    <div id="home" role="tabpanel" aria-labelledby="home-tab">
      <section className="filter-panel" aria-label="Filters" style={{marginTop: '20px'}}>
        {(isMobile || hasFilters) && (
          <div className="filter-panel-header">
            <div className="filter-panel-actions">
              {hasFilters && (
                <div className="filter-active-bar">
                  <span className="filter-active-dot" aria-hidden="true" />
                  <span className="filter-active-label">Filters on</span>
                  <span className="filter-active-divider" aria-hidden="true" />
                  <button
                    type="button"
                    className="filter-clear-btn"
                    onClick={reset}
                    aria-label="Clear all filters"
                  >
                    <X size={13} />
                    <span>Clear</span>
                  </button>
                </div>
              )}
              {isMobile && (
                <button
                  type="button"
                  className={`btn btn-ghost btn-sm filter-toggle-btn ${hasFilters ? '' : 'alone'}`}
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-expanded={filtersOpen}
                  aria-controls="goals-filter-body"
                >
                  <Funnel size={14} />
                  <span>{filtersOpen ? 'Hide filters' : 'Show filters'}</span>
                  {filtersOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              )}
            </div>
          </div>
        )}

        {(!isMobile || filtersOpen) && (
          <div id="goals-filter-body" className="filter-panel-body">
            <div className="filter-grid">
              <div className="filter-field">
                <Select
                  label={'League'}
                  options={[
                    {key: 1, value: 1, displayName: 'World Cup'},
                    {key: 2, value: 2, displayName: 'Champions League'},
                    {key: 3, value: 3, displayName: 'Europa League'},
                    {key: 39, value: 39, displayName: 'Premier League'},
                    {key: 45, value: 45, displayName: 'FA Cup'},
                    {key: 48, value: 48, displayName: 'League Cup'},
                  ]}
                  value={selectedLeagueId}
                  onChange={handleSelectedLeagueChange}
                ></Select>
              </div>
              <div className="filter-field">
                <Select
                  label={'Team'}
                  options={
                    getTeamsResponse &&
                    getTeamsResponse.teams &&
                    getTeamsResponse.teams.map((team) => ({
                      key: team.id,
                      value: team.id,
                      displayName: team.name,
                    }))
                  }
                  value={selectedTeamId}
                  onChange={handleSelectedTeamChange}
                  onSearchChange={handleTeamSearchInputChange}
                  onFirstInteraction={() => getTeams().then((data) => setGetTeamsResponse(data))}
                  showSearchInput
                ></Select>
              </div>
              <div className="filter-field">
                <Select
                  label={'Player'}
                  options={
                    searchPlayersResponse &&
                    searchPlayersResponse.players &&
                    searchPlayersResponse.players.map((player) => ({
                      key: player.id,
                      value: player,
                      displayName: player.name,
                    }))
                  }
                  value={selectedPlayer}
                  onChange={handleSelectedPlayerChange}
                  onSearchChange={handlePlayerSearchInputChange}
                  onFirstInteraction={() =>
                    searchPlayers('').then((data) => setSearchPlayersResponse(data))
                  }
                  showSearchInput
                ></Select>
              </div>
              <div className="filter-field">
                <Input
                  label={'Keyword'}
                  placeholder={'Search for a moment...'}
                  value={searchInput}
                  onInput={setSearchInput}
                  onEnterKeyDown={handleSubmit}
                ></Input>
              </div>
            </div>
            <p className="filter-hint">
              Tip: press <kbd>Enter</kbd> in the keyword field to search.
            </p>
          </div>
        )}
      </section>

      <div className="feed-header">
        <div>
          <h2 className="feed-title">Latest goals</h2>
        </div>
        {!loading && (
          <div className="feed-meta" aria-live="polite">
            {total} {total === 1 ? 'goal' : 'goals'}
          </div>
        )}
      </div>

      {loading && (
        <div className="goals-grid" aria-busy="true" aria-label="Loading goals">
          {[0, 1, 2, 3].map((i) => (
            <div className="skeleton-card" key={i}>
              <div className="loading-skeleton skeleton-media"></div>
              <div className="skeleton-body">
                <div className="loading-skeleton skeleton-line" style={{width: '90%'}}></div>
                <div className="loading-skeleton skeleton-line" style={{width: '70%'}}></div>
                <div className="loading-skeleton skeleton-line"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && goals.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon" aria-hidden="true">
            ◎
          </div>
          <h3>No goals found</h3>
          <p>Try a different filter or clear your search to see more goals.</p>
          {hasFilters && (
            <button type="button" className="btn btn-accent btn-sm mt-3" onClick={reset}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {!loading && goals.length > 0 && (
        <>
          <div className="goals-grid">
            {goals.map((goal) => (
              <div key={goal.id} data-cy="goal-container">
                <Video goal={goal} onDelete={() => handleDeleteGoal(goal)}></Video>
              </div>
            ))}
          </div>

          <div ref={sentinelRef} className="infinite-sentinel" aria-hidden="true" />

          <div className="feed-status" aria-live="polite">
            {loadingMore && <span className="feed-status-pill">Loading more goals…</span>}
            {!loadingMore && hasMore && <span className="feed-status-muted">Scroll for more</span>}
            {!loadingMore && !hasMore && goals.length > 0 && (
              <span className="feed-status-muted">You’re all caught up.</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Goals;
