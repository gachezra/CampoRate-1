
import { useState, useEffect, useCallback } from 'react';
import { Room } from '../types';
import { getRoomDetails, getGameData } from '../utils/api';
import toast from 'react-hot-toast';

type BackendRoomResponse = {
  clientRoom: Room;
  fullRoom?: any;
};

export const useGameRoom = (roomId: string | undefined) => {
  const [backendRoom, setBackendRoom] = useState<BackendRoomResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRoomData = useCallback(async () => {
    if (!roomId) return;
    try {
      setError(null);
      const roomData = await getRoomDetails(roomId);
      if (roomData && (roomData as any).clientRoom) {
        setBackendRoom({ clientRoom: (roomData as any).clientRoom, fullRoom: (roomData as any).fullRoom });
      } else {
        setBackendRoom({ clientRoom: roomData });
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch room data';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [roomId]);

  const fetchGameData = useCallback(async () => {
    if (!roomId) return;
    try {
      const gameData = await getGameData(roomId);
      if (gameData && (gameData as any).clientRoom) {
        setBackendRoom({ clientRoom: (gameData as any).clientRoom, fullRoom: (gameData as any).fullRoom });
      } else {
        setBackendRoom({ clientRoom: gameData });
      }
    } catch (err: any) {
      console.error('Failed to fetch game data:', err);
    }
  }, [roomId]);

  useEffect(() => {
    fetchRoomData();
  }, [fetchRoomData]);

  // Real-time updates every 5 seconds
  useEffect(() => {
    if (!roomId || backendRoom?.clientRoom?.status !== 'playing') return;
    const interval = setInterval(() => {
      fetchGameData();
    }, 5000);
    return () => clearInterval(interval);
  }, [roomId, backendRoom?.clientRoom?.status, fetchGameData]);

  return {
    room: backendRoom?.clientRoom || null,
    fullRoom: backendRoom?.fullRoom,
    isLoading,
    error,
    refetch: fetchRoomData,
    updateGameState: fetchGameData
  };
};