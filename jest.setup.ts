// Atrapa AsyncStorage dostarczana przez bibliotekę – przechowuje dane w pamięci.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
