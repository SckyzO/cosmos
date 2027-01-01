// A line between two blocks, alone or with a word in it.

import { Button, Divider } from '@sckyzo/cosmos-react';

export const SignInChoices = () => (
  <div className="space-y-4">
    <Button className="w-full">Sign in with a password</Button>
    <Divider inset="or" />
    <Button className="w-full" variant="secondary">
      Send me a link
    </Button>
  </div>
);
