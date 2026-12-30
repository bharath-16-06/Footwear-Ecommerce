import api from '../api';

// Get all products from JSON Server
export async function getProducts() {
    const response = await api.get('/products');
    return response.data;
}

// Get all categories from JSON Server
export async function getCategories() {
    const response = await api.get('/categories');
    return response.data;
}

// Get a single product
export async function getProduct(id) {
    try {
        const response = await api.get(
            '/products/' + encodeURIComponent(id)
        );

        return response.data;

    } catch (error) {
        if (error.response?.status !== 404) {
            throw error;
        }

        const products = await getProducts();

        const previous = products.find(
            p => p.legacyId === String(id)
        );

        if (previous) {
            return previous;
        }

        throw error;
    }
}

// Check whether old catalog data is available
const migrationKey = 'solestyle.catalogImported';

export function hasSavedCatalog() {
    return localStorage.getItem(migrationKey) !== 'true' &&
        (
            localStorage.getItem('products') !== null ||
            localStorage.getItem('categories') !== null
        );
}

function readSavedArray(key) {
    const records = JSON.parse(
        localStorage.getItem(key) || '[]'
    );

    if (!Array.isArray(records)) {
        throw new Error('Invalid saved ' + key + ' data');
    }

    return records;
}

// Transfer existing products and categories to JSON Server
export async function importSavedCatalog() {

    const savedProducts = readSavedArray('products').map(p => ({
        id: p.id == null ? '' : String(p.id),
        name: p.name,
        price: Number(p.price),
        category: p.category,
        image: p.image,
        description: p.description
    }));

    const ids = new Set();

    for (const p of savedProducts) {
        if (
            !p.id ||
            ids.has(p.id) ||
            typeof p.name !== 'string' ||
            !p.name.trim() ||
            !Number.isFinite(p.price) ||
            p.price < 1 ||
            typeof p.category !== 'string' ||
            !p.category.trim() ||
            typeof p.image !== 'string' ||
            typeof p.description !== 'string'
        ) {
            throw new Error('Invalid saved product data');
        }

        ids.add(p.id);
    }

    const savedCategories = readSavedArray('categories').map(
        c => typeof c === 'string' ? c : c?.name
    );

    if (savedCategories.some(
        c => typeof c !== 'string' || !c.trim()
    )) {
        throw new Error('Invalid saved category data');
    }

    const categoryNames = [...new Set([
        ...savedCategories,
        ...savedProducts.map(p => p.category)
    ])];

    const [serverProducts, serverCategories] =
        await Promise.all([
            getProducts(),
            getCategories()
        ]);

    let addedProducts = 0;
    let updatedProducts = 0;
    let addedCategories = 0;

    // Import categories
    for (const name of categoryNames) {

        const existing = serverCategories.some(
            category => category.name === name
        );

        if (!existing) {
            const response = await api.post(
                '/categories',
                { name }
            );

            serverCategories.push(response.data);
            addedCategories++;
        }
    }

    // Import products
    for (const product of savedProducts) {

        const { id, ...fields } = product;

        const existing = serverProducts.find(
            p => String(p.id) === id || p.legacyId === id
        );

        if (existing) {
            await api.patch(
                '/products/' + encodeURIComponent(existing.id),
                fields
            );

            updatedProducts++;

        } else {
            const response = await api.post('/products', {
                ...fields,
                legacyId: id
            });

            serverProducts.push(response.data);
            addedProducts++;
        }
    }

    localStorage.setItem(migrationKey, 'true');

    return {
        addedProducts,
        updatedProducts,
        addedCategories
    };
}