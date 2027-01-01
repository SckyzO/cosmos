// A page for an address that does not exist. A link takes the look of a button with `buttonClass`.

import { Button, buttonClass, ErrorPage } from '@sckyzo/cosmos-react';

export const NotFound = () => (
  <ErrorPage
    code={404}
    title="Page not found"
    description="The page you are looking for does not exist."
    actions={
      <>
        <a href="/" className={buttonClass()}>
          Go home
        </a>
        <Button variant="secondary" onClick={() => history.back()}>
          Back
        </Button>
      </>
    }
  />
);
