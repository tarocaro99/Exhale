// Mock data and copy for the Exhale prototype.
// Copy is verbatim from CLAUDE.md Section 6. "⏎" in the spec is stored as "\n".

import type { Pod, StatsDay, StatsWeek, StatsMonth } from './types';

// ---------------------------------------------------------------------------
// Pods (Section 6.8)
// ---------------------------------------------------------------------------

export const pods: Pod[] = [
  {
    id: 1,
    theme: 'blue',
    size: 4,
    members: [
      { rank: 1, initials: 'MK', name: 'Maya', accent: 'coral', chips: ['on track', 'calm'], streak: 18 },
      { rank: 2, initials: 'YO', name: 'You', accent: 'green', chips: ['not shared yet'], streak: 12, isYou: true },
      { rank: 3, initials: 'JR', name: 'Jordan', accent: 'pink', chips: ['on track', 'calm'], streak: 9 },
      { rank: 4, initials: 'SP', name: 'Sam', accent: 'blue', chips: ['quiet today'], streak: 6 },
    ],
  },
  {
    id: 2,
    theme: 'green',
    size: 4,
    members: [
      { rank: 1, initials: 'YO', name: 'You', accent: 'pink', chips: ['not shared yet'], streak: 12, isYou: true },
      { rank: 2, initials: 'TV', name: 'Tara', accent: 'blue', chips: ['on track', 'calm'], streak: 11 },
      { rank: 3, initials: 'DM', name: 'Devon', accent: 'green', chips: ['quiet today'], streak: 5 },
      { rank: 4, initials: 'LL', name: 'Liv', accent: 'yellow', chips: ['quiet today'], streak: 3 },
    ],
  },
  {
    id: 3,
    theme: 'orange',
    size: 5,
    members: [
      { rank: 1, initials: 'RT', name: 'Ria', accent: 'green', chips: ['on track', 'calm'], streak: 23 },
      { rank: 2, initials: 'PP', name: 'Peter', accent: 'pink', chips: ['on track', 'calm'], streak: 17 },
      { rank: 3, initials: 'YO', name: 'You', accent: 'yellow', chips: ['not shared yet'], streak: 12, isYou: true },
      { rank: 4, initials: 'MJ', name: 'Mary', accent: 'blue', chips: ['resetting'], streak: 3 },
      { rank: 5, initials: 'CC', name: 'Cayden', accent: 'coral', chips: ['resetting'], streak: 3 },
    ],
  },
  {
    id: 4,
    theme: 'pink',
    size: 9,
    collapsible: true,
    members: [
      { rank: 1, initials: 'KZ', name: 'Kara', accent: 'blue', chips: ['on track', 'calm'], streak: 34 },
      { rank: 2, initials: 'FG', name: 'Frankie', accent: 'coral', chips: ['on track', 'calm'], streak: 25 },
      { rank: 3, initials: 'KC', name: 'Kallie', accent: 'yellow', chips: ['on track', 'calm'], streak: 18 },
      { rank: 4, initials: 'YO', name: 'You', accent: 'coral', chips: ['not shared yet'], streak: 12, isYou: true },
      { rank: 5, initials: 'JL', name: 'Joyce', accent: 'green', chips: ['on track', 'calm'], streak: 10 },
      { rank: 6, initials: 'TT', name: 'Tamara', accent: 'pink', chips: ['resetting'], streak: 2, expandedOnly: true },
      { rank: 7, initials: 'LY', name: 'Lee', accent: 'blue', chips: ['quiet today'], streak: 9, expandedOnly: true },
      { rank: 8, initials: 'DM', name: 'Mina', accent: 'green', chips: ['quiet today'], streak: 5, expandedOnly: true },
      { rank: 9, initials: 'RT', name: 'Rissa', accent: 'yellow' /* frames 231:6266 / 231:5418 show yellow; spec text said blue */, chips: ['quiet today'], streak: 5, expandedOnly: true },
    ],
  },
];

// ---------------------------------------------------------------------------
// Stats (Section 6.4 – 6.6)
// ---------------------------------------------------------------------------

export const statsDay: StatsDay = {
  title: 'What your stats say today',
  subtitle: 'Looks like you’ve taken 5% fewer puffs compared to last week!',
  dailyCalm: 78,
  heatmapRows: ['12a', '6a', '12p', '6p'],
  activityLabels: ['morning', 'afternoon', 'evening', 'overnight'],
  tiles: [
    { value: '78%', label: 'CALM SCORE' },
    { value: '6', label: 'SESSIONS' },
    { value: '48', unit: 'm', label: 'EXHALED' },
    { value: '12', label: 'STREAK' },
  ],
};

export const statsWeek: StatsWeek = {
  title: 'What your stats say this week',
  subtitle: 'Lighter than last week, and the weekend barely counted',
  days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  tiles: [
    { value: '81%', label: 'AVG CALM' },
    { value: '31', label: 'SESSIONS' },
    { value: '4.6', unit: 'h', label: 'EXHALED' },
    { value: '12', label: 'STREAK' },
  ],
};

export const statsMonth: StatsMonth = {
  title: 'Your monthly stats',
  subtitle: "You're down 18% from last month, your calmest stretch yet!",
  puffs: '380',
  puffsLabel: 'puffs this month',
  delta: '↓ 18% vs last month',
  goalPercent: '68',
  goalLabel: 'of goal',
  goals: [
    { label: 'Puffs', value: '380/460', current: 380, total: 460 },
    { label: 'Clean days', value: '12/15', current: 12, total: 15 },
  ],
  weeks: ['W1', 'W2', 'W3', 'W4', 'W5'],
  timeOfDayLegend: ['Morning', 'Afternoon', 'Evening', 'Overnight'],
  bestStreak: '28',
  bestStreakLabel: 'days clean',
  tiles: [
    { value: '128', label: 'SESSIONS' },
    { value: '18', label: 'SKIPPED' },
    { value: '76%', label: 'AVG CALM' },
  ],
};

// ---------------------------------------------------------------------------
// User (Section 6.3 / 6.10)
// ---------------------------------------------------------------------------

export const user = {
  firstName: 'Soren',
  handle: '@sorensick20',
  initials: 'YO',
  displayName: 'Your Name',
  tag: 'deep diver',
  streak: '12',
  minutes: '1.2k',
  podsCount: '3',
};

// ---------------------------------------------------------------------------
// Copy (Section 6)
// ---------------------------------------------------------------------------

/** 6.1 / 6.2 */
export const authCopy = {
  wordmark: 'exhale',
  tagline: 'BREATHE TOGETHER',
  logInTab: 'LOG IN',
  signUpTab: 'SIGN UP',
  welcomeBack: '● WELCOME BACK',
  usernameOrEmailField: 'username or email ',
  passwordField: 'password',
  logInButton: 'LOG IN',
  logInFooter: "don't have an account?  sign up",
  createAccountHeading: '● Create Account',
  confirmPasswordField: 'confirm password*',
  yourUsernameHeading: '● Your Username',
  autoGeneratedCaption: 'AUTO-GENERATED · CHANGE ANYTIME IN PROFILE',
  handle: '@sorensick20',
  createAccountButton: 'CREATE ACCOUNT',
};

/** 6.3 / 6.4 (Home and Stats header copy) */
export const homeCopy = {
  greeting: 'Good evening, Soren',
  subtitle: 'Take a deep breath—you got this!',
  viewUsage: 'VIEW USAGE',
  caption: 'one step closer\nto your goal',
  statsDailyCalmLabel: 'DAILY CALM',
  statsDayTitle: 'What your stats say today',
  statsDaySubtitle: 'Looks like you’ve taken 5% fewer puffs compared to last week!',
};

/** 6.7 / 6.8 */
export const podStatusCopy = {
  podsTitle: 'Pods',
  podsSubtitle: 'See what your friends are up to',
  title: 'Pods Status',
  subtitle: 'Your pod’s progress, side by side',
  autoSharingOffTitle: 'Auto-sharing is off',
  autoSharingOffBody: 'Your pod sees “quiet today” instead of today’s stats. ',
  autoSharingOffBodyLine2: 'Share once to show today only.',
  shareTodayButton: "Share today's progress",
  yourStatsHeading: 'YOUR STATS · what your pod can see',
  leaderboardHeading: 'THIS WEEK · by streak',
  inPod: 'in pod',
  showMore: 'Tap to show more',
  hide: 'Hide',
  footer: 'Ranked by streak. Can\'t be climbed just by using more. \nDown days show as "quiet today."',
};

/** 6.9 */
export const sharingSheetCopy = {
  title: 'Sharing settings',
  description: 'Controls how your row appears to the pod.',
  autoShareLabel: 'Auto-share progress',
  autoShareHelp: 'Off: your pod sees "paused" until you share.',
  showRealNameLabel: 'Show my real name',
  showRealNameHelp: 'Off shows initials only. Small pods still guess.',
  showRawNumbersLabel: 'Show raw numbers',
  showRawNumbersHelp: 'Off shows "on track / calm" instead of %.',
  doneButton: 'Done',
};

/** 6.10 */
export const profileCopy = {
  header: 'Profile',
  toneDialHeading: '● TONE DIAL',
  toneDialDescription: 'Choose how you want to be talked to on tough days',
  toneEdge: 'EDGE',
  toneNudge: 'NUDGE',
  toneGentle: 'gentle',
  toneFirm: 'firm',
  accountHeading: '● ACCOUNT',
  accountFirstName: 'Soren',
  accountDisplayNameLink: 'Your Name  ›',
  statStreakLabel: 'STREAK',
  statMinutesLabel: 'MINUTES',
  statPodsLabel: 'PODS',
  displayName: 'Your Name',
  handleLine: '@sorensick20  ·  deep diver',
};

/** 6.11 */
export const editNameCopy = {
  header: 'Profile',
  back: '‹ Back',
  usernameHeading: '● Edit Username',
  usernameNote: 'Heads up: your username is part of your account address, so changing it changes your address too',
  usernamePlaceholder: 'username',
  displayNameHeading: '● Display Name',
  displayNameNote: 'The name pod members see by default. Make it anything you want. Switch display or real name in settings.',
  displayNamePlaceholder: 'display name',
  doneButton: 'Done',
};

/** 6.12 */
export const settingsCopy = {
  header: 'Settings',
  back: '‹ Back',
  dailyTriggerTime: 'Daily trigger time',
  dailyTriggerTimeValue: '8:00 PM  ›',
  friendsAndPods: 'Friends & pods',
  friendsAndPodsValue: '4  ›',
  notifications: 'Notifications',
  password: 'Password',
  passwordValue: '********  ›',
  logOut: 'Log out',
  logOutValue: '›',
  devicesHeading: '● DEVICES',
  devicesDescription: 'PAIR A DVS MODULE TO TRACK PUFFS AUTOMATICALLY  ·  MULTIPLE DEVICES SYNC INTO ONE FEED',
  noDevices: 'no devices paired yet',
  pairNewDevice: 'PAIR NEW DEVICE',
  simulateDevice: 'no hardware yet?  simulate a device',
};

/** 6.13 */
export const changePasswordCopy = {
  header: 'Profile',
  back: '‹ Back',
  newPasswordHeading: '● New Password',
  newPasswordNote: 'A strong password prevents unauthorized access to your digital accounts, sensitive data, and personal devices.',
  newPasswordPlaceholder: 'new password',
  confirmPasswordHeading: '● Confirm Password',
  confirmPasswordPlaceholder: 'confirm password',
  changePasswordButton: 'Change Password',
};

/** Pod Status extras (not in spec copy). */
export const podStatusExtra = {
  /** Toast after "Share today's progress". TODO(design): undesigned (OPEN_QUESTIONS #3). */
  sharedToast: 'Shared today’s progress with your pod',
  todayTile: 'TODAY',
  tiles: [
    { value: '6', label: 'sessions' },
    { value: '48', unit: 'm', label: 'exhaled' },
    { value: '12', label: 'streak' },
  ],
  dayStreak: 'day streak',
};
