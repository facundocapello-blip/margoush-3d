import { Composition } from 'remotion';
import { Intro, INTRO_DURA } from './videos/Intro';
import { PostChaky } from './videos/PostChaky';
import { PostCepi } from './videos/PostCepi';
import { PostLale } from './videos/PostLale';
import { PostPinky } from './videos/PostPinky';
import { Final } from './videos/Final';

const video = { width: 1280, height: 720, fps: 30, durationInFrames: 210 };
// Remotion no admite «_» en los ids; render.mjs vuelve a «_» en el nombre del archivo.
const SIMPLES = { 'post-chaky': PostChaky, 'post-cepi': PostCepi, 'post-lale': PostLale, 'post-pinky': PostPinky };

export const Root = () => (
  <>
    <Composition id="intro" component={Intro} {...video} durationInFrames={INTRO_DURA} />
    {Object.entries(SIMPLES).map(([id, component]) => (
      <Composition key={id} id={id} component={component} {...video} />
    ))}
    {(['douge', 'marine'] as const).map(heroId => (
      <Composition key={heroId} id={'final-' + heroId} component={Final} defaultProps={{ heroId }} {...video} />
    ))}
  </>
);
