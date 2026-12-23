import {formatDistance} from 'date-fns';
import Cookies from 'js-cookie';
import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {API_BASE_URL} from '../lib/api/core';
import {Goal} from '../lib/api/goals';
import {cloudfrontEnabled} from '../lib/utils';

const DEFAULT_BUTTON_TEXT = 'Copy link';
const CLICKED_BUTTON_TEXT = 'Copied!';
const FAILED_BUTTON_TEXT = 'Copy failed';
const CLOUDFRONT_BASE_URL = 'https://s3-redditsoccergoals.top90.io/';
const REDDIT_COMMENTS_BASE_URL = 'https://www.reddit.com/r/soccer/comments/';

interface Props {
  goal: Goal;
  onDelete?: () => void;
}

function Video({goal, onDelete}: Props) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [buttonText, setButtonText] = useState(DEFAULT_BUTTON_TEXT);
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout>>();
  const [disableButton, setDisableButton] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setLoggedIn(!!Cookies.get('top90-logged-in'));
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(timer);
    };
  });

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {threshold: 0.12, rootMargin: '0px 0px -40px 0px'}
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function copyTextToClipboard(text: string) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (!ok) throw new Error('Copy command failed');
  }

  async function copyShareUrl() {
    const shareBase = API_BASE_URL.startsWith('http') ? API_BASE_URL : 'https://api.top90.io';
    const goalUrl = `${shareBase}/message_preview/${goal.id}`;

    try {
      await copyTextToClipboard(goalUrl);
      setButtonText(CLICKED_BUTTON_TEXT);
    } catch {
      setButtonText(FAILED_BUTTON_TEXT);
    }

    setDisableButton(true);

    const timeout = setTimeout(() => {
      setButtonText(DEFAULT_BUTTON_TEXT);
      setDisableButton(false);
    }, 3000);

    setTimer(timeout);
  }

  function formatDateAgo(date: Date): string {
    const now = new Date();

    return formatDistance(date, now, {addSuffix: true})
      .replace('about ', '')
      .replace('less than a minute ago', 'just now');
  }

  function getPostId(fullName: string) {
    return fullName.substring(3, fullName.length);
  }

  function getCloudfrontUrl(s3Key: string) {
    return `${CLOUDFRONT_BASE_URL}${s3Key}`;
  }

  function getThumbnailUrl(goal: Goal) {
    return cloudfrontEnabled() ? getCloudfrontUrl(goal.thumbnailS3Key) : goal.thumbnailPresignedUrl;
  }

  function getVideoUrl(goal: Goal) {
    return cloudfrontEnabled() ? getCloudfrontUrl(goal.s3ObjectKey) : goal.presignedUrl;
  }

  return (
    <article
      ref={cardRef}
      className={`goal-card reveal-card ${isVisible ? 'is-visible' : ''}`}
      key={goal.redditPostTitle}
    >
      <div className="goal-card-reveal-fill" aria-hidden="true">
        <div className="goal-card-reveal-shimmer" />
      </div>
      <div className="goal-card-media">
        <video
          poster={getThumbnailUrl(goal)}
          controls
          playsInline
          muted={true}
          preload="metadata"
        >
          <source src={getVideoUrl(goal)} type="video/mp4"></source>
        </video>
      </div>
      <div className="goal-card-body">
        <h3 className="goal-card-title" title={goal.redditPostTitle}>
          {goal.redditPostTitle}
        </h3>
        <div className="goal-card-footer">
          <div className="goal-card-actions">
            <button
              onClick={() => copyShareUrl()}
              disabled={disableButton}
              className="card-action"
              type="button"
            >
              {buttonText}
            </button>
            <a
              href={`${REDDIT_COMMENTS_BASE_URL}${getPostId(goal.redditFullname)}`}
              target="_blank"
              rel="noreferrer"
              className="card-action"
            >
              Comments
            </a>
            <Link key={goal.fixtureId} to={`/fixtures/${goal.fixtureId}`} className="card-action">
              Fixture
            </Link>
            {loggedIn && (
              <button
                onClick={() => {
                  onDelete && onDelete();
                }}
                disabled={disableButton}
                className="card-action danger"
                type="button"
              >
                Delete
              </button>
            )}
          </div>
          <div className="goal-card-time">{formatDateAgo(new Date(goal.redditPostCreatedAt))}</div>
        </div>
      </div>
    </article>
  );
}

export default Video;
