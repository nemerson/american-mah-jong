import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { CardId } from './types/mahjong';
import { DEFAULT_CARD_ID, getAllCards } from './engine/cardData';
import { loadSavedCustomCards } from './engine/customCardLoader';
import { GameBoard } from './components/GameBoard';
import { Lobby } from './components/Lobby';
import { LocalLobby } from './components/LocalLobby';
import { SettingsPanel } from './components/SettingsPanel';
import { detectRemote } from './net/createTransport';
import { useTheme, TILE_SETS } from './theme/themes';
import { EnvironmentContext, MatContext, TileSetIdContext, TileStyleContext, UiSkinContext } from './theme/TileStyleContext';

const CARD_STORAGE_KEY = 'amj-card-id';

function readInitialCardId(): CardId {
  loadSavedCustomCards();
  try {
    const saved = localStorage.getItem(CARD_STORAGE_KEY);
    if (saved && getAllCards().some(c => c.id === saved)) return saved as CardId;
  } catch {
    // localStorage unavailable
  }
  return DEFAULT_CARD_ID;
}

function App() {
  const { theme, setEnvironment, setMat, setTiles, setUiSkin } = useTheme();
  // Multiplayer pages (served by the game server, or `?server`) boot into the
  // multiplayer Lobby; single-player / Electron boots into the solo LocalLobby.
  const remote = detectRemote().remote;
  const [localScreen, setLocalScreen] = useState<'lobby' | 'game'>('lobby');
  const [localCardId, setLocalCardId] = useState<CardId>(readInitialCardId);
  const [gameKey, setGameKey] = useState(0);

  const handleSelectLocalCard = (cardId: CardId) => {
    setLocalCardId(cardId);
    try {
      localStorage.setItem(CARD_STORAGE_KEY, cardId);
    } catch {
      // localStorage unavailable
    }
  };

  const handleStartLocalGame = (cardId: CardId) => {
    handleSelectLocalCard(cardId);
    setGameKey(k => k + 1);
    setLocalScreen('game');
  };

  const artStyle = (TILE_SETS.find(t => t.id === theme.tiles) ?? TILE_SETS[0]).artStyle;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="app-shell"
        data-env={theme.environment}
        data-mat={theme.mat}
        data-tiles={theme.tiles}
        data-ui={theme.uiSkin}
      >
        <EnvironmentContext.Provider value={theme.environment}>
          <MatContext.Provider value={theme.mat}>
            <UiSkinContext.Provider value={theme.uiSkin}>
              <TileSetIdContext.Provider value={theme.tiles}>
                <TileStyleContext.Provider value={artStyle}>
                  <SettingsPanel
                    theme={theme}
                    onEnvironmentChange={setEnvironment}
                    onMatChange={setMat}
                    onTilesChange={setTiles}
                    onUiSkinChange={setUiSkin}
                  />
                  {remote ? (
                    <Lobby />
                  ) : localScreen === 'lobby' ? (
                    <LocalLobby
                      selectedCardId={localCardId}
                      onSelectCard={handleSelectLocalCard}
                      onStartGame={handleStartLocalGame}
                    />
                  ) : (
                    <GameBoard
                      key={gameKey}
                      initialCardId={localCardId}
                      onReturnToLobby={() => setLocalScreen('lobby')}
                    />
                  )}
                </TileStyleContext.Provider>
              </TileSetIdContext.Provider>
            </UiSkinContext.Provider>
          </MatContext.Provider>
        </EnvironmentContext.Provider>
      </div>
    </MotionConfig>
  );
}

export default App;
