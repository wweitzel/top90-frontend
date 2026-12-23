import {useEffect, useState} from 'react';
import {usePrevious} from '../hooks/usePrevious';
import {useWindowSize} from '../hooks/useWindowSize';

interface Option {
  displayName: string;
  key: any;
  value: any;
}

interface SelectProps {
  label?: string;
  options?: Option[];
  value?: any;
  onChange: (value: any) => void;
  showSearchInput?: boolean;
  onSearchChange?: (value: string) => void;
  showAllOption?: boolean;
  onFirstInteraction?: () => void;
}

function Select({
  label,
  options,
  value,
  onChange,
  showSearchInput = false,
  onSearchChange = () => {},
  showAllOption = true,
  onFirstInteraction = () => {},
}: SelectProps) {
  const currentOption = options?.find((option) => option.value == value);
  const [searchText, setSearchText] = useState('');
  const prevSearchText = usePrevious(searchText);
  const [hadFirstInteraction, setHadFirstInteraction] = useState(false);
  const {isMobile} = useWindowSize();

  const dropdownId = `${label}-dropdown`;

  useEffect(() => {
    const id = setTimeout(() => {
      if (searchText || (prevSearchText && prevSearchText.length > 0)) {
        onSearchChange(searchText);
      }
    }, 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useEffect(() => {
    if (hadFirstInteraction) {
      onFirstInteraction();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hadFirstInteraction]);

  return (
    <div className="form-group min-w-0" style={{width: '100%'}}>
      <label className="form-label" htmlFor={dropdownId}>
        {label}
      </label>
      <div className="d-flex">
        <div className="dropdown mr-1 w-100">
          <button
            onClick={() => setHadFirstInteraction(true)}
            type="button"
            className="btn btn-secondary dropdown-toggle w-100 text-start overflow-hidden"
            id={dropdownId}
            data-bs-toggle="dropdown"
            aria-haspopup="true"
            aria-expanded="false"
            data-offset="10,20"
          >
            <span
              className="d-inline-block align-middle"
              style={{
                maxWidth: 'calc(100% - 16px)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {currentOption?.displayName || 'All'}
            </span>
          </button>
          <div
            className="dropdown-menu overflow-auto w-100 pt-0 shadow"
            style={{maxHeight: isMobile ? '260px' : '320px'}}
            aria-labelledby={dropdownId}
            role="menu"
          >
            {showSearchInput && (
              <div
                style={{
                  padding: '8px 6px 6px',
                  position: 'sticky',
                  top: 0,
                  background: 'inherit',
                  zIndex: 1,
                }}
              >
                <input
                  type="text"
                  className="form-control"
                  id={`${label}-search`}
                  placeholder={`Search ${label?.toLowerCase() || ''}...`}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  autoComplete="off"
                  aria-label={`${label} search`}
                  role="search"
                />
              </div>
            )}
            {showAllOption && (
              <button
                className={`dropdown-item ${!currentOption ? 'active' : ''}`}
                onClick={() => onChange(0)}
                aria-selected={!currentOption}
                role="option"
                type="button"
              >
                All {label ? label.toLowerCase() + 's' : ''}
              </button>
            )}
            {options &&
              options
                .sort((option1, option2) =>
                  option1.displayName < option2.displayName
                    ? -1
                    : option1.displayName > option2.displayName
                      ? 1
                      : 0
                )
                .map((option) => (
                  <button
                    className={`dropdown-item ${
                      currentOption && currentOption.value == option.value ? 'active' : ''
                    }`}
                    key={option.key}
                    onClick={() => onChange(option.value)}
                    aria-selected={currentOption && currentOption.value === option.value}
                    role="option"
                    type="button"
                  >
                    {option.displayName}
                  </button>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Select;
