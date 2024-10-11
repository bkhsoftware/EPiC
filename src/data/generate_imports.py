import os

def to_camel_case(filename):
    parts = filename.replace('-', '_').split('_')
    return parts[0] + ''.join(part.capitalize() for part in parts[1:])

def generate_import_statements(directory):
    # Walk through directory and subdirectories to find all .json files
    imports = []
    file_names = []

    for root, _, files in os.walk(directory):
        for file in files:
            if file.endswith('.json'):
                file_name = os.path.splitext(file)[0]
                camel_case_name = to_camel_case(file_name)
                relative_path = os.path.relpath(os.path.join(root, file), directory)
                imports.append(f"import {camel_case_name} from './{relative_path.replace(os.sep, '/')}';")
                file_names.append(f"'{file_name}'")

    # Print the generated import statements
    print("\n".join(imports))
    print("\n// Add these to your fileNames array:")
    print(f"fileNames = [{', '.join(file_names)}];")

# Set your target directory here
directory = './exercises'

generate_import_statements(directory)

