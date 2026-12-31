import * as THREE from 'three';

const COVER_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const COVER_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  uniform float uScale;
  uniform vec3 uClearColor;
  varying vec2 vUv;

  void main() {
    float screenAspect = uResolution.x / max(uResolution.y, 1.0);
    float imageAspect = uImageResolution.x / max(uImageResolution.y, 1.0);

    vec2 ratio = vec2(
      min(screenAspect / imageAspect, 1.0),
      min(imageAspect / screenAspect, 1.0)
    );

    vec2 uv = (vUv - 0.5) * ratio / max(uScale, 0.0001) + 0.5;

    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(uClearColor, 1.0);
      return;
    }

    gl_FragColor = texture2D(uMap, uv);
  }
`;

export function createCoverBackground(
  textureLoader,
  textureUrl,
  { scale = 1, clearColor = 0x000000 } = {}
) {
  const uniforms = {
    uMap: { value: null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uImageResolution: { value: new THREE.Vector2(1, 1) },
    uScale: { value: scale },
    uClearColor: { value: new THREE.Color(clearColor) },
  };

  const bgScene = new THREE.Scene();
  const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const bgMaterial = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: COVER_VERTEX_SHADER,
    fragmentShader: COVER_FRAGMENT_SHADER,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMaterial);
  bgScene.add(quad);

  const bgTexture = textureLoader.load(textureUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    uniforms.uMap.value = tex;
    const img = tex.image;
    if (img?.width && img?.height) {
      uniforms.uImageResolution.value.set(img.width, img.height);
    }
  });
  bgTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    bgScene,
    bgCamera,
    uniforms,
    resize(width, height) {
      uniforms.uResolution.value.set(Math.max(width, 1), Math.max(height, 1));
    },
    render(renderer, targetScene, camera) {
      const prevAutoClear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.render(targetScene, camera);
      renderer.autoClear = prevAutoClear;
    },
  };
}