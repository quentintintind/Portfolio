import { useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAM_TARGET } from '../data/projects.js';
import { createPortfolioScene } from '../scene/createScene.js';
import { createSceneAnimator } from '../scene/animateScene.js';

const BOOMBOX_DRAG_SENSITIVITY = 0.008;

export function usePortfolioCanvas({
  containerRef,
  selectedIdRef,
  onSelectProject,
  onTooltipChange,
  scrollStateRef,
  onScrollStateChange,
  onSequenceStateChange,
  audioAnalysisRef,
}) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const { scene, camera, background, items, clickableMeshes, state } =
      createPortfolioScene();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    state.audioAnalysis = audioAnalysisRef || { current: null };

    if (scrollStateRef) {
      scrollStateRef.current = state;
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;
    container.appendChild(renderer.domElement);

    background?.resize(width * dpr, height * dpr);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(CAM_TARGET);
    controls.enabled = false;
    controls.update();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };
    let isDraggingBoombox = false;
    let boomboxDragStartX = 0;
    let boomboxDragStartYaw = 0;
    let boomboxDragMoved = false;

    const isInteractiveUiEvent = (event) => {
      if (!event?.target || typeof event.target.closest !== 'function') {
        return false;
      }
      return Boolean(event.target.closest('[data-ui-interactive="true"]'));
    };

    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const hitBoombox = (event) => {
      if (!state.boombox) return false;
      updatePointer(event);
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObject(state.boombox, true).length > 0;
    };

    const handlePointerMove = (event) => {
      if (isDraggingBoombox) {
        const dx = event.clientX - boomboxDragStartX;
        if (Math.abs(dx) > 4) boomboxDragMoved = true;
        state.boomboxDragYaw =
          boomboxDragStartYaw + dx * BOOMBOX_DRAG_SENSITIVITY;
        document.body.style.cursor = 'grabbing';
        onTooltipChange((prev) =>
          prev.visible ? { ...prev, visible: false } : prev
        );
        return;
      }

      if (isInteractiveUiEvent(event)) {
        if (state.hoveredItem) {
          state.hoveredItem.hovered = false;
          state.hoveredItem = null;
        }
        document.body.style.cursor = 'default';
        onTooltipChange((prev) =>
          prev.visible ? { ...prev, visible: false } : prev
        );
        return;
      }

      updatePointer(event);
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const hitItem = hits.length > 0 ? hits[0].object.userData.itemData : null;

      if (state.hoveredItem && state.hoveredItem !== hitItem) {
        state.hoveredItem.hovered = false;
      }

      state.hoveredItem = hitItem;

      if (state.hoveredItem) {
        state.hoveredItem.hovered = true;
        document.body.style.cursor = 'pointer';
        onTooltipChange({
          visible: true,
          x: event.clientX,
          y: event.clientY,
          project: state.hoveredItem.project ?? state.hoveredItem,
        });
      } else if (hitBoombox(event)) {
        document.body.style.cursor = 'grab';
        onTooltipChange((prev) =>
          prev.visible ? { ...prev, visible: false } : prev
        );
      } else {
        document.body.style.cursor = 'default';
        onTooltipChange((prev) =>
          prev.visible ? { ...prev, visible: false } : prev
        );
      }
    };

    const handlePointerDown = (event) => {
      downPos = { x: event.clientX, y: event.clientY };
      boomboxDragMoved = false;

      if (event.button === 0 && !isInteractiveUiEvent(event) && hitBoombox(event)) {
        isDraggingBoombox = true;
        boomboxDragStartX = event.clientX;
        boomboxDragStartYaw = state.boomboxDragYaw ?? 0;
        document.body.style.cursor = 'grabbing';
      }
    };

    const handlePointerUp = (event) => {
      const wasDraggingBoombox = isDraggingBoombox;
      const didMoveBoombox = boomboxDragMoved;

      if (isDraggingBoombox) {
        isDraggingBoombox = false;
        boomboxDragMoved = false;
        document.body.style.cursor = 'default';
      }

      if (isInteractiveUiEvent(event)) return;

      const dist = Math.hypot(
        event.clientX - downPos.x,
        event.clientY - downPos.y
      );
      if (dist > 6) return;

      updatePointer(event);
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitItem = hits[0].object.userData.itemData;
        if (hitItem) {
          onSelectProject(hitItem.project);
        }
      } else if (
        selectedIdRef.current !== null &&
        !(wasDraggingBoombox && didMoveBoombox)
      ) {
        onSelectProject(null);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    const stopAnimation = createSceneAnimator({
      renderer,
      scene,
      camera,
      background,
      items,
      state,
      selectedIdRef,
      scrollStateRef,
      onScrollStateChange,
      onSequenceStateChange,
    });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio, 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      background?.resize(w * nextDpr, h * nextDpr);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      stopAnimation();
      if (scrollStateRef) {
        scrollStateRef.current = null;
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.body.style.cursor = 'default';
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    containerRef,
    selectedIdRef,
    onSelectProject,
    onTooltipChange,
    scrollStateRef,
    onScrollStateChange,
    onSequenceStateChange,
    audioAnalysisRef,
  ]);
}