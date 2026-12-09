
import bpy
import sys
import os
import json
import argparse

def parse_args():
    args = sys.argv
    args = args[args.index("--") + 1:] if "--" in args else []

    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)

    return parser.parse_args(args)

def optimize_scene():
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue

        if obj.data:
            obj.data.validate(verbose=False)
            obj.data.update()

    for datablocks in (
        bpy.data.meshes,
        bpy.data.materials,
        bpy.data.images,
        bpy.data.curves,
        bpy.data.cameras,
        bpy.data.lights,
    ):
        for datablock in list(datablocks):
            if datablock.users == 0:
                datablocks.remove(datablock)

def export_glb(output_path):
    bpy.ops.export_scene.gltf(
        filepath=output_path,
        export_format="GLB",
        export_apply=True,
        export_image_format="AUTO",
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
        export_draco_color_quantization=10,
        export_draco_generic_quantization=12,
    )

def main():
    args = parse_args()

    input_path = os.path.abspath(args.input)
    output_path = os.path.abspath(args.output)

    if not os.path.isfile(input_path):
        raise FileNotFoundError(input_path)

    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    bpy.ops.wm.open_mainfile(filepath=input_path)

    optimize_scene()
    export_glb(output_path)

    result = {
        "success": True,
        "input": input_path,
        "output": output_path,
        "output_size_bytes": os.path.getsize(output_path),
        "objects": len(bpy.context.scene.objects),
        "meshes": len(bpy.data.meshes),
        "compression": "DRACO",
    }

    print("OPTIMIZER_RESULT:" + json.dumps(result))

if __name__ == "__main__":
    main()
