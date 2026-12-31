import type { ComponentType } from 'react';
import { ClosingSlide } from './ClosingSlide.tsx';
import { CoolSlide } from './CoolSlide.tsx';
import { DoAnythingSlide } from './DoAnythingSlide.tsx';
import { KissesHugsSlide } from './KissesHugsSlide.tsx';
import { ListenYapsSlide } from './ListenYapsSlide.tsx';
import { LoyalSlide } from './LoyalSlide.tsx';
import { NeverCheatSlide } from './NeverCheatSlide.tsx';
import { ReplyQuicklySlide } from './ReplyQuicklySlide.tsx';
import { TitleSlide } from './TitleSlide.tsx';
import { TreatRightSlide } from './TreatRightSlide.tsx';
import { TwistSlide } from './TwistSlide.tsx';

export const SLIDES: ComponentType[] = [
  TitleSlide,
  NeverCheatSlide,
  TreatRightSlide,
  ReplyQuicklySlide,
  DoAnythingSlide,
  CoolSlide,
  ListenYapsSlide,
  LoyalSlide,
  KissesHugsSlide,
  TwistSlide,
  ClosingSlide,
];
