import type { ForumPost } from './forum';

type ForumCopy = Partial<Pick<ForumPost, 'title' | 'excerpt' | 'body'>>;

export const forumCopy: Record<string, ForumCopy> = {
  'admin-official': { title: 'Do practice commands work in ranked', excerpt: 'They only work when you have the right access in practice', body: ['No they do not work in a normal ranked match', 'Use practice mode to try things out before you queue'] },
  'practice-console': { title: 'Where do I change the practice key', excerpt: 'Check your key settings and make sure you are hosting', body: ['Many setups use F1 but you can change the key', 'If nothing opens check that you are in your own practice game'] },
  'aim-drill-safe': { title: 'How do I practice without queueing', excerpt: 'Use a practice game and repeat the same move', body: ['Pick one target and try the same move a few times', 'You can see what gets easier without a ranked game on the line'] },
  'after-patch': { title: 'What should I check after an update', excerpt: 'Look at status first and test in practice', body: ['Check the status page and wait if an update is still being worked on', 'When it is ready try a short practice game before joining a live match'] },
  'aim-modules': { title: 'Which tier has aim help', excerpt: 'Lite has map info and Pro has more combat options', body: ['Lite focuses on seeing what is happening around you', 'Pro adds the extra combat options listed on the product page'] },
  'aim-drill-host': { title: 'Can I practice team fights offline', excerpt: 'Use practice mode and reset between tries', body: ['Start a practice game and try the same fight a few times', 'Keep the setup the same so you can tell what improved'] },
  'esp-include': { title: 'What comes with player ESP', excerpt: 'Check the current product page for the full list', body: ['It can show player markers distance info and map details', 'Start with a few options so your screen stays easy to read'] },
  'esp-setup': { title: 'How do I set up ESP the first time', excerpt: 'Start simple and change one setting at a time', body: ['Pick colors you can see and keep the map clear', 'Try it in practice and hide anything that gets in your way'] },
  'fov-settings': { title: 'What FOV should I use', excerpt: 'Try small changes and see what feels comfortable', body: ['There is no one setting that works for everyone', 'Change it a little at a time and keep the last setting you liked'] },
  'aim-smooth': { title: 'What does smoothing do', excerpt: 'It changes how quickly the aim setting moves', body: ['Higher smoothing usually feels slower and lower smoothing feels faster', 'Try one change at a time so you know what helped'] },
  'shot-timing-drill': { title: 'How do I test timing outside ranked', excerpt: 'Repeat the same action in practice first', body: ['Use one setup and try it a few times in practice', 'Change one thing and compare how it feels'] },
  'skin-info': { title: 'What does the skin preview change', excerpt: 'It only changes what you see on your screen', body: ['It does not add a skin to your account', 'Other players can still see your normal skin'] },
  'eac-init': { title: 'Does an anti cheat error mean a ban', excerpt: 'It can also be a game file or startup problem', body: ['The error alone does not tell you that your account is banned', 'Check the full message and use the official launcher to repair the game'] },
  'ext-loader': { title: 'What is an external loader', excerpt: 'It is a separate app used with the game', body: ['The loader runs as its own app and gets updates through the portal', 'Check the current setup guide because support can change after an update'] },
  'stream-check': { title: 'Will ESP show in my recording', excerpt: 'Make a test recording with your real stream setup', body: ['Record a short clip using the same scene you plan to stream', 'Watch the saved video since it may look different from the preview'] },
  'hwid-check': { title: 'Should I contact support about a hardware block', excerpt: 'Read the notice before buying a fix', body: ['Check whether the problem is on the account or the PC', 'Share the exact message with support so you know which steps fit'] },
  'pre-install': { title: 'What should I check before installing', excerpt: 'Read the product page and current status', body: ['Make sure your PC matches the listed requirements', 'Use the portal guide and ask support if a step is unclear'] },
};
