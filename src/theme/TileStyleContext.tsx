import { createContext, useContext } from 'react';
import type { EnvironmentId, TileArtStyle, UiSkinId } from './themes';

// The active tile set's art style, provided once at the app shell and read
// by every TileFace. This avoids prop-drilling through GameBoard → PlayerHand →
// MahJongTile → TileFace (and through count-only/exposure render paths).
export const TileStyleContext = createContext<TileArtStyle>('chinoiserie');

export const useTileStyle = (): TileArtStyle => useContext(TileStyleContext);

export const TileSetIdContext = createContext<string>('chinoiserie');

export const useTileSetId = (): string => useContext(TileSetIdContext);

export const EnvironmentContext = createContext<EnvironmentId | 'custom'>('chinoiserie');

export const useEnvironment = (): EnvironmentId | 'custom' => useContext(EnvironmentContext);

export const MatContext = createContext<string>('chinoiserie');

export const useMatId = (): string => useContext(MatContext);

export const UiSkinContext = createContext<UiSkinId>('chinoiserie');

export const useUiSkin = (): UiSkinId => useContext(UiSkinContext);
