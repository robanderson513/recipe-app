import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon, { IconName } from '../../consts/icons';
import { APP_ROUTES, NAVIGATION_LINKS } from '../../routes';
import Button from '../ui/Button/Button';
import NavigationLinks from './NavigationLinks';
import './navigation.css';

const DESKTOP_NAVIGATION_ID = 'desktop-navigation-panel';

function AppLayout({ children }: { children: ReactNode }) {
  const [isNavigationOpen, setIsNavigationOpen] = useState(false);
  const navigationRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const showBottomNavigation = NAVIGATION_LINKS.some((link) => link.to === pathname);
  const backTo = APP_ROUTES.find((route) => route.path === pathname)?.backTo;

  useEffect(() => {
    if (!isNavigationOpen) {
      return;
    }

    const closeNavigationOnOutsideClick = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        (navigationRef.current?.contains(target) || target.closest(`[aria-controls="${DESKTOP_NAVIGATION_ID}"]`))
      ) {
        return;
      }

      setIsNavigationOpen(false);
    };

    document.addEventListener('click', closeNavigationOnOutsideClick);
    return () => document.removeEventListener('click', closeNavigationOnOutsideClick);
  }, [isNavigationOpen]);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="flex items-center gap-2">
          {backTo && (
            <Button variant="icon" aria-label="Back to recipes" onClick={() => navigate(backTo)}>
              <Icon name={IconName.ArrowBack} />
            </Button>
          )}
          <Link className="brand" to="/" aria-label="Recipe App home">
            Recipe App
          </Link>
        </div>
        <Button
          variant="icon"
          aria-controls={DESKTOP_NAVIGATION_ID}
          aria-expanded={isNavigationOpen}
          aria-label={isNavigationOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setIsNavigationOpen((isOpen) => !isOpen)}
        >
          <Icon name={isNavigationOpen ? IconName.Close : IconName.Menu} />
        </Button>
      </header>

      <div className="content-layout">
        <aside
          ref={navigationRef}
          className={`desktop-sidebar${isNavigationOpen ? ' is-open' : ''}`}
          id={DESKTOP_NAVIGATION_ID}
          aria-label="Desktop navigation"
          aria-hidden={!isNavigationOpen}
          inert={!isNavigationOpen}
        >
          <NavigationLinks variant="desktop" />
        </aside>

        <main className="page-content">{children}</main>
      </div>

      {showBottomNavigation && <NavigationLinks variant="mobile" />}
    </div>
  );
}

export default AppLayout;
