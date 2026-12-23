export const attributeList: (n: Node) => Attr[] = (n: Node) => [
    ...(n as HTMLElement).attributes,
];

// The names of the attributes that came from the template.
const names = new WeakMap<Node, string[]>();

// Saves the attribute names of "from" unless "node" already has some.
export const remember = (node: Node, from?: Node) => {
    if (from || !names.has(node)) {
        names.set(
            node,
            attributeList(from || node).map(({ name }) => name)
        );
    }
};

export const isRemembered = (node: Node, name: string) =>
    names.get(node)?.includes(name);
