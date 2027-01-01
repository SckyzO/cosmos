// Every link of the components through the router of the app. With Next.js, give its `Link` as it
// is; with React Router, `AppLink` is `<Link to={href} {...props} />`.

import { Breadcrumb, LinkProvider, type LinkComponentProps } from '@sckyzo/cosmos-react';

const navigate = (path: string) => history.pushState(null, '', path);

const AppLink = ({ href, onClick, children, ...props }: LinkComponentProps) => (
  <a
    {...props}
    href={href}
    onClick={(event) => {
      onClick?.(event);
      if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      navigate(href);
    }}
  >
    {children}
  </a>
);

export const App = () => (
  <LinkProvider component={AppLink}>
    <Breadcrumb items={[{ label: 'Hosts', href: '/hosts' }, { label: 'node-a01' }]} />
  </LinkProvider>
);
