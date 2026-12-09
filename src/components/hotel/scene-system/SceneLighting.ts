
import * as THREE from "three";

const LIGHT_INTENSITY_MULTIPLIER = 0.05;

type SceneLightData = {
  type: "spot" | "point" | "directional";
  position: THREE.Vector3;
  direction: THREE.Vector3;
  color: THREE.Color;
  intensity: number;
  distance: number;
  decay: number;
  angle?: number;
  penumbra?: number;
  castShadow: boolean;
};

export type SceneLightingResult = {
  group: THREE.Group;
  lights: THREE.Light[];
  dispose: () => void;
};

function readLight(
  light: THREE.Light,
  normalizedScene: THREE.Object3D
): SceneLightData | null {
  let type: SceneLightData["type"];

  if (light instanceof THREE.SpotLight) {
    type = "spot";
  } else if (light instanceof THREE.PointLight) {
    type = "point";
  } else if (light instanceof THREE.DirectionalLight) {
    type = "directional";
  } else {
    return null;
  }

  const sceneQuaternion = normalizedScene.getWorldQuaternion(
    new THREE.Quaternion()
  );

  const inverseSceneQuaternion = sceneQuaternion.invert();

  const worldPosition = light.getWorldPosition(
    new THREE.Vector3()
  );

  const position = normalizedScene.worldToLocal(
    worldPosition.clone()
  );

  const worldQuaternion = light.getWorldQuaternion(
    new THREE.Quaternion()
  );

  const direction = new THREE.Vector3(0, 0, -1)
    .applyQuaternion(worldQuaternion)
    .applyQuaternion(inverseSceneQuaternion)
    .normalize();

  const data: SceneLightData = {
    type,
    position,
    direction,
    color: light.color.clone(),
    intensity: light.intensity * LIGHT_INTENSITY_MULTIPLIER,
    distance: 0,
    decay: 0,
    castShadow: light.castShadow,
  };

  if (light instanceof THREE.SpotLight) {
    data.distance = light.distance;
    data.decay = light.decay;
    data.angle = light.angle;
    data.penumbra = light.penumbra;
  }

  if (light instanceof THREE.PointLight) {
    data.distance = light.distance;
    data.decay = light.decay;
  }

  return data;
}

function createLight(
  data: SceneLightData,
  group: THREE.Group
): THREE.Light {
  let light: THREE.Light;

  if (data.type === "spot") {
    const spot = new THREE.SpotLight(
      data.color,
      data.intensity,
      data.distance,
      data.angle,
      data.penumbra,
      data.decay
    );

    const target = new THREE.Object3D();

    target.position.copy(
      data.position.clone().add(data.direction)
    );

    spot.position.copy(data.position);
    spot.target = target;

    group.add(target);
    light = spot;
  } else if (data.type === "point") {
    const point = new THREE.PointLight(
      data.color,
      data.intensity,
      data.distance,
      data.decay
    );

    point.position.copy(data.position);
    light = point;
  } else {
    const directional = new THREE.DirectionalLight(
      data.color,
      data.intensity
    );

    const target = new THREE.Object3D();

    target.position.copy(
      data.position.clone().add(data.direction)
    );

    directional.position.copy(data.position);
    directional.target = target;

    group.add(target);
    light = directional;
  }

  light.castShadow = data.castShadow;
  group.add(light);

  return light;
}

export function createSceneLighting(
  normalizedScene: THREE.Object3D
): SceneLightingResult {
  normalizedScene.updateMatrixWorld(true);

  const lightData: SceneLightData[] = [];
  const originalLights: THREE.Light[] = [];

  normalizedScene.traverse((object) => {
    if (!(object instanceof THREE.Light)) return;

    const data = readLight(object, normalizedScene);

    if (!data) return;

    lightData.push(data);
    originalLights.push(object);
  });

  const group = new THREE.Group();
  group.name = "RecreatedSceneLighting";

  const lights = lightData.map((data) =>
    createLight(data, group)
  );

  originalLights.forEach((light) => {
    light.removeFromParent();
  });

  normalizedScene.add(group);
  normalizedScene.updateMatrixWorld(true);

  return {
    group,
    lights,
    dispose: () => {
      normalizedScene.remove(group);
      group.clear();
    },
  };
}
