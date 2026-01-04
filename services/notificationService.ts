import * as Notifications from 'expo-notifications';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Define player control actions
Notifications.setNotificationCategoryAsync('PLAYER_CONTROLS', [
  {
    identifier: 'PAUSE',
    buttonTitle: '⏸ Pause',
    options: { opensAppToForeground: false },
  },
  {
    identifier: 'PLAY',
    buttonTitle: '▶ Play',
    options: { opensAppToForeground: false },
  },
  {
    identifier: 'STOP',
    buttonTitle: '⏹ Stop',
    options: { opensAppToForeground: false },
  },
]);

// Show or update player notification
export const showPlayerNotification = async (isPlaying: boolean, title: string, storyId: string | null) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: title || 'StorySama',
      body: isPlaying ? 'Playing...' : 'Paused',
      data: { storyId }, // 👈 This will let us open the story on tap
      categoryIdentifier: 'PLAYER_CONTROLS',
    },
    trigger: null,
  });
};
