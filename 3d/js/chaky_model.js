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
  let reaction = 0;

  function play(next) {
    if (active === next) return;
    active?.fadeOut(0.12);
    next.reset().fadeIn(0.12).play();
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
      model.traverse(object => { if (object.isSkinnedMesh) object.frustumCulled = false; });
      pivot = new T.Group();
      pivot.scale.setScalar(height / size);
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
    react() {
      if (!hit) return;
      reaction = hit.getClip().duration;
      if (active === hit) hit.reset().play();
      else play(hit);
    },
    draw(dt, { x, y, z, angle, dancing, beat }) {
      if (status !== '3d' || disposed) return false;
      pivot.visible = true;
      pivot.position.set(x, y, z);
      pivot.rotation.y = angle;
      if (reaction <= 0) play(dancing ? dance : idle);
      if (dancing && beat > 0) dance.setEffectiveTimeScale(dance.getClip().duration / (2 * beat));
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
