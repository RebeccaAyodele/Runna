import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online =
        state.isConnected !== false && state.isInternetReachable !== false;
      setIsConnected(online);
    });

    NetInfo.fetch().then((state) => {
      const online =
        state.isConnected !== false && state.isInternetReachable !== false;
      setIsConnected(online);
    });

    return () => unsubscribe();
  }, []);

  return { isConnected };
}
