// Each release action resolves to a reviewed flag or validated numeric adjustment.
export const feedbackTopics = [
  {
    id: 'game-bug',
    label: 'Something broke',
    reply: 'Your bug report is queued for support. Keep the receipt if you contact the studio.',
  },
  {
    id: 'small-controls',
    label: 'Room buttons are too small',
    reply: 'Your request for larger room buttons has been recorded. Matching reports can activate larger tap targets for everyone.',
  },
  {
    id: 'hard-to-read-timer',
    label: 'The round timer is hard to read',
    reply: 'Your request for a clearer timer has been recorded. Matching reports can activate a larger clock for everyone.',
  },
  {
    id: 'adjust-interface',
    label: 'Request a text or spacing change',
    reply: 'Your requested setting has been recorded. Matching requests can publish this adjustment to the game.',
  },
  {
    id: 'suggestion',
    label: 'Suggest a change',
    reply: 'Your suggestion is queued for the studio. Matching requests for a supported interface change can publish an update. Keep the receipt if you want to follow up.',
  },
  {
    id: 'join-help',
    label: 'I can’t join or rejoin a room',
    reply: 'Open the original game tab first. If the seat is still active, it reconnects there. Otherwise choose Host or join, then Join with a room code. Ask the host for the current six-character code if the room has closed or filled up.',
  },
  {
    id: 'export-help',
    label: 'I can’t save a meme',
    reply: 'Open a revealed meme and choose Export meme. Wait for the preview, then choose Download PNG. On a phone, Share or save to Photos may also be available. You can reopen recent reveals in the Meme library.',
  },
  {
    id: 'profile-help',
    label: 'I need help with my profile',
    reply: 'Open Sign in and choose Already have a recovery key? Enter the key only in the sign-in form. If you still have a signed-in device, you can replace the recovery key under Player profile. Keep the new key private.',
  },
  {
    id: 'help',
    label: 'Help with the game',
    reply: 'Your question is queued. The FAQ covers joining rooms, submitting captions, voting and saving memes. You can contact the studio with your receipt for a personal reply.',
  },
];
