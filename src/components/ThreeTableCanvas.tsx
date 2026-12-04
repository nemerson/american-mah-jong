import { useEffect, useRef } from 'react';
import type { PlayerView } from '../net/types';
import type { Tile } from '../types/mahjong';
import type { UiSkinId } from '../theme/themes';
import { TableSceneController, type BoardTileHoverInfo, type DiscardSortMode } from '../scene3d/TableSceneController';

export interface ThreeTableCanvasProps {
  view: PlayerView;
  orderedHand: Tile[];
  selectedTileIds: string[];
  lastDrawnTileId: string | null;
  swappableJokersByOwner: Map<number, Set<number>>;
  canClaimDiscard: boolean;
  discardSortMode: DiscardSortMode;
  highlightTileKey: string | null;
  tileSetId: string;
  matId: string;
  uiSkin: UiSkinId;
  onTileClick: (tile: Tile) => void;
  onReorder: (newOrder: Tile[]) => void;
  onClaimLatestDiscard: () => void;
  onSwapExposedJoker: (ownerIndex: number, exposureIndex: number) => void;
  onHoverBoardTile?: (info: BoardTileHoverInfo | null) => void;
  onContextFailed?: () => void;
}

export function ThreeTableCanvas(props: ThreeTableCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<TableSceneController | null>(null);
  const latestPropsRef = useRef(props);
  useEffect(() => {
    latestPropsRef.current = props;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initial = latestPropsRef.current;
    try {
      const controller = new TableSceneController(canvas, {
        ...initial,
        onTileClick: tile => latestPropsRef.current.onTileClick(tile),
        onReorder: order => latestPropsRef.current.onReorder(order),
        onClaimLatestDiscard: () => latestPropsRef.current.onClaimLatestDiscard(),
        onSwapExposedJoker: (owner, exp) => latestPropsRef.current.onSwapExposedJoker(owner, exp),
        onHoverBoardTile: info => latestPropsRef.current.onHoverBoardTile?.(info),
      });
      controllerRef.current = controller;
      return () => {
        controller.dispose();
        controllerRef.current = null;
      };
    } catch {
      initial.onContextFailed?.();
      return undefined;
    }
  }, []);

  useEffect(() => {
    controllerRef.current?.syncProps({
      ...props,
      onTileClick: tile => latestPropsRef.current.onTileClick(tile),
      onReorder: order => latestPropsRef.current.onReorder(order),
      onClaimLatestDiscard: () => latestPropsRef.current.onClaimLatestDiscard(),
      onSwapExposedJoker: (owner, exp) => latestPropsRef.current.onSwapExposedJoker(owner, exp),
      onHoverBoardTile: info => latestPropsRef.current.onHoverBoardTile?.(info),
    });
  }, [
    props,
    props.view,
    props.orderedHand,
    props.selectedTileIds,
    props.lastDrawnTileId,
    props.swappableJokersByOwner,
    props.canClaimDiscard,
    props.discardSortMode,
    props.highlightTileKey,
    props.tileSetId,
    props.matId,
    props.uiSkin,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className="three-table-canvas"
      aria-label="3D American Mah Jongg Tabletop"
    />
  );
}
