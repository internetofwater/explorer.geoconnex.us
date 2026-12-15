export const flattenProperties = (
    properties: Record<string, unknown>
): Record<string, string | number | boolean> => {
    const result: Record<string, string | number | boolean> = {};

    Object.entries(properties).forEach(([key, value]) => {
        switch (typeof value) {
            case 'string':
            case 'number':
            case 'boolean':
                result[key] = value;
                break;
            case 'undefined':
                result[key] = 'undefined';
                break;
            default:
                result[key] = JSON.stringify(value);
        }
    });

    return result;
};
