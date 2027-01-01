// A video that loads nothing from its site before the click on it (`facade`).

import { VideoEmbed } from '@sckyzo/cosmos-react';

export const Introduction = () => (
  <VideoEmbed
    src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ"
    title="Introduction to the cluster"
    poster="/images/introduction.jpg"
    facade
    rounded
  />
);
