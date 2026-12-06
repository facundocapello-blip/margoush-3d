// The preview loads the glTF extension only when the 3D version is requested.
const loaderUrl = new URL('../vendor/three-r128-gltf-loader.js', import.meta.url);
const modelUrl = new URL('../assets/chaky-model.glb', import.meta.url);
let loaderReady;

function loadExtension() {
  if (THREE.GLTFLoader) return Promise.resolve();
  if (!loaderReady) {
    loaderReady = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = loaderUrl.href;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load the glTF extension'));
      };
      document.head.append(script);
    }).catch(error => {
      loaderReady = null;
      throw error;
    });
  }
  return loaderReady;
}

function disposeModel(model) {
  const resources = new Set();
  model.traverse(object => {
    if (object.geometry) resources.add(object.geometry);
    if (object.skeleton) resources.add(object.skeleton);
    for (const material of [object.material].flat().filter(Boolean)) {
      resources.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value);
      }
    }
  });
  for (const resource of resources) resource.dispose?.();
}

export function createChakyPreview(scene, height) {
  const T = THREE;
  let disposed = false;
  let status = 'loading';
  let model, pivot, mixer, idle, dance, hit, active;
  let baseScale = 1;
  let reaction = 0;
  let popT = 0;
  let flashT = 0;
  const flashMats = [];
  const flashColor = new T.Color('#ffd36e');

  function play(next) {
    if (active === next) return;
    active?.fadeOut(0.10);
    next.reset().fadeIn(0.10).play();
    active = next;
  }

  loadExtension()
    .then(() => new T.GLTFLoader().loadAsync(modelUrl.href))
    .then(gltf => {
      if (disposed) {
        disposeModel(gltf.scene);
        return;
      }
      model = gltf.scene;
      const clips = ['Idle', 'Dance', 'Hit'].map(name => T.AnimationClip.findByName(gltf.animations, name));
      if (clips.some(clip => !clip)) throw new Error('Incomplete Chaky animation data');
      const bounds = new T.Box3().setFromObject(model);
      const size = bounds.max.y - bounds.min.y;
      if (!Number.isFinite(size) || size <= 0) throw new Error('Invalid Chaky model bounds');
      model.position.y = -bounds.min.y;
      model.traverse(object => {
        if (object.isSkinnedMesh) object.frustumCulled = false;
        for (const mat of [object.material].flat().filter(Boolean)) {
          if (mat.emissive && !flashMats.includes(mat)) flashMats.push(mat);
        }
      });
      pivot = new T.Group();
      baseScale = height / size;
      pivot.scale.setScalar(baseScale);
      pivot.visible = false;
      pivot.add(model);
      scene.add(pivot);
      mixer = new T.AnimationMixer(model);
      [idle, dance, hit] = clips.map(clip => mixer.clipAction(clip));
      hit.setLoop(T.LoopOnce, 1);
      hit.clampWhenFinished = true;
      active = idle.play();
      status = '3d';
    })
    .catch(() => {
      if (model && !disposed) disposeModel(model);
      if (pivot) scene.remove(pivot);
      model = pivot = null;
      status = 'sprite';
    });

  return {
    get status() { return status; },
    get clip() { return active?.getClip().name ?? null; },
    react(hex) {
      if (!hit) return;
      reaction = hit.getClip().duration;
      popT = 0.24;
      flashT = 0.18;
      if (hex) flashColor.set(hex);
      if (active === hit) hit.reset().play();
      else play(hit);
    },
    draw(dt, { x, y, z, angle, dancing, beat, ko = false }) {
      if (status !== '3d' || disposed) return false;
      pivot.visible = true;
      pivot.position.set(x, y, z);
      pivot.rotation.y = angle;
      pivot.rotation.x = ko ? 0.35 : 0;
      if (popT > 0) {
        popT = Math.max(0, popT - dt);
        const k = Math.sin((popT / 0.24) * Math.PI);
        pivot.scale.set(baseScale * (1 + k * 0.08), baseScale * (1 - k * 0.06), baseScale * (1 + k * 0.08));
      } else if (ko) {
        pivot.scale.set(baseScale, baseScale * 0.88, baseScale);
      } else {
        pivot.scale.setScalar(baseScale);
      }
      if (flashT > 0 || flashMats.length) {
        flashT = Math.max(0, flashT - dt);
        const em = (flashT / 0.18) * 0.38;
        for (const mat of flashMats) {
          mat.emissive.copy(flashColor);
          mat.emissiveIntensity = em;
        }
      }
      if (reaction <= 0) play(dancing && !ko ? dance : idle);
      if (dancing && !ko && beat > 0) dance.setEffectiveTimeScale(dance.getClip().duration / (2 * beat));
      mixer.update(dt);
      reaction = Math.max(0, reaction - dt);
      return true;
    },
    dispose() {
      disposed = true;
      if (model) {
        mixer?.stopAllAction();
        mixer?.uncacheRoot(model);
        if (pivot) scene.remove(pivot);
        disposeModel(model);
      }
    }
  };
}
