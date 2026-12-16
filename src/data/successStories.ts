import { TECH_LEADERS_STORIES } from './stories/batch1_tech';
import { INDUSTRY_AND_FINANCE_STORIES } from './stories/batch2_industry_finance';
import { BRANDS_AND_MEDIA_STORIES } from './stories/batch3_brands_media';
import { SCIENCE_AND_TURKEY_STORIES } from './stories/batch4_science_turkey';
import { BusinessLeaderStory } from './stories/types';

export {
  STORY_SECTORS,
  type BiographyChapter,
  type BusinessLeaderStory,
  type CareerLesson,
  type StorySector,
  type TimelineMilestone,
} from './stories/types';

const RAW_SUCCESS_STORIES: BusinessLeaderStory[] = [
  ...TECH_LEADERS_STORIES,
  ...INDUSTRY_AND_FINANCE_STORIES,
  ...BRANDS_AND_MEDIA_STORIES,
  ...SCIENCE_AND_TURKEY_STORIES,
];

export const SUCCESS_STORIES: BusinessLeaderStory[] = RAW_SUCCESS_STORIES.map(
  (story) => ({
    ...story,
    photoUrl: story.photoUrl || `/assets/leaders/${story.id}.jpg`,
  })
);
