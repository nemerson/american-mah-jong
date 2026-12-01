import { MotionConfig } from 'framer-motion';
import { GameBoard } from './components/GameBoard';
import { Lobby } from './components/Lobby';
import { SettingsPanel } from './components/SettingsPanel';
import { detectRemote } from './net/createTransport';
import { useTheme, TILE_SETS } from './theme/themes';
import { EnvironmentContext, MatContext, TileSetIdContext, TileStyleContext, UiSkinContext } from './theme/TileStyleContext';

function App() {
  const { theme, setEnvironment, setMat, setTiles, setUiSkin } = useTheme();
  // Multiplayer pages (served by the game server, or `?server`) boot into the
  // lobby; single-player / Electron drops straight into a local game.
  const remote = detectRemote().remote;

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
                  {remote ? <Lobby /> : <GameBoard />}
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
