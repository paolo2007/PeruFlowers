
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import {
    createProduct,
    deleteProduct,
    getProducts,
    Product,
    updateProduct,
} from '../services/productService';

type Props = {
    onBack: () => void;
};

type ProductForm = {
    title: string;
    description: string;
    category: string;
    price: string;
    thumbnail: string;
};

const EMPTY_FORM: ProductForm = {
    title: '',
    description: '',
    category: '',
    price: '',
    thumbnail: '',
};

const COLORS = {
    background: '#FAF4F1',
    burgundy: '#813B55',
    dark: '#422D36',
    secondary: '#927D84',
    white: '#FFFFFF',
    pink: '#FFF3F5',
    border: '#F0E5E2',
    muted: '#A18A92',
};

const CatalogScreen = ({ onBack }: Props) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [modalVisible, setModalVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getProducts();
            setProducts(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Ocurrió un error al cargar los productos.',
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    // Abrir formulario para crear
    const openCreateForm = () => {
        setEditingProduct(null);
        setForm(EMPTY_FORM);
        setModalVisible(true);
    };

    // Abrir formulario para editar
    const openEditForm = (product: Product) => {
        setEditingProduct(product);

        setForm({
            title: product.title,
            description: product.description,
            category: product.category,
            price: String(product.price),
            thumbnail: product.thumbnail,
        });

        setModalVisible(true);
    };

    // Actualizar campos del formulario
    const updateField = (field: keyof ProductForm, value: string) => {
        setForm(previous => ({
            ...previous,
            [field]: value,
        }));
    };

    // Crear o actualizar producto
    const handleSave = async () => {
        const title = form.title.trim();
        const description = form.description.trim();
        const category = form.category.trim();
        const thumbnail = form.thumbnail.trim();
        const price = Number(form.price.replace(',', '.'));

        if (!title || !description || !category || !form.price.trim() || !thumbnail) {
            Alert.alert(
                'Campos incompletos',
                'Completa todos los campos del producto.',
            );
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            Alert.alert(
                'Precio inválido',
                'Ingresa un precio mayor que cero.',
            );
            return;
        }

        const productData = {
            title,
            description,
            category,
            price,
            thumbnail,
        };

        try {
            setSaving(true);

            if (editingProduct) {
                await updateProduct({
                    id: editingProduct.id,
                    ...productData,
                });

                Alert.alert('Producto actualizado', 'Los cambios se guardaron correctamente.');
            } else {
                await createProduct(productData);

                Alert.alert('Producto creado', 'El producto se agregó al catálogo correctamente.');
            }

            setModalVisible(false);
            setEditingProduct(null);
            setForm(EMPTY_FORM);

            await loadProducts();
        } catch (err) {
            Alert.alert(
                'Error',
                err instanceof Error
                    ? err.message
                    : 'No se pudo guardar el producto.',
            );
        } finally {
            setSaving(false);
        }
    };

    // Eliminar producto
    const handleDelete = (product: Product) => {
        Alert.alert(
            'Eliminar producto',
            `¿Estás seguro de eliminar "${product.title}" del catálogo?`,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteProduct(product.id);
                            await loadProducts();

                            Alert.alert(
                                'Producto eliminado',
                                'El producto se eliminó correctamente.',
                            );
                        } catch (err) {
                            Alert.alert(
                                'Error',
                                'No se pudo eliminar el producto.',
                            );
                        }
                    },
                },
            ],
        );
    };

    // Tarjeta de producto
    const renderProduct = ({ item }: { item: Product }) => (
        <View style={styles.productCard}>
            <Image
                source={{ uri: item.thumbnail }}
                style={styles.productImage}
                resizeMode="contain"
            />

            <View style={styles.productInfo}>
                <Text style={styles.category}>
                    {item.category}
                </Text>

                <Text style={styles.productName} numberOfLines={2}>
                    {item.title}
                </Text>

                <Text style={styles.description} numberOfLines={2}>
                    {item.description}
                </Text>

                <Text style={styles.price}>
                    S/ {item.price.toFixed(2)}
                </Text>

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => openEditForm(item)}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.actionText}>
                            Editar
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.actionText}>
                            Eliminar
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={onBack}
                    accessibilityRole="button"
                    accessibilityLabel="Volver a pedidos"
                >
                    <Text style={styles.backText}>‹</Text>
                </TouchableOpacity>

                <View style={styles.headerText}>
                    <Text style={styles.brand}>
                        Peru<Text style={styles.brandHighlight}>Flowers</Text>
                    </Text>

                    <Text style={styles.subtitle}>
                        ADMINISTRACIÓN DEL CATÁLOGO
                    </Text>
                </View>
            </View>

            <View style={styles.heading}>
                <Text style={styles.title}>
                    Catálogo de productos
                </Text>

                <Text style={styles.descriptionHeading}>
                    Administra los productos de PeruFlowers.
                </Text>

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={openCreateForm}
                    activeOpacity={0.85}
                >
                    <Text style={styles.addButtonText}>
                        + Nuevo producto
                    </Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.burgundy} />

                    <Text style={styles.message}>
                        Cargando productos...
                    </Text>
                </View>
            ) : error ? (
                <View style={styles.center}>
                    <Text style={styles.errorTitle}>
                        No se pudo cargar el catálogo
                    </Text>

                    <Text style={styles.errorMessage}>
                        {error}
                    </Text>

                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={loadProducts}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.retryText}>
                            Reintentar
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={products}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderProduct}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text style={styles.message}>
                                No hay productos disponibles.
                            </Text>
                        </View>
                    }
                />
            )}

            {/* Modal para crear y editar productos */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingView
                    style={styles.modalBackground}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <View style={styles.modalContent}>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            <Text style={styles.modalTitle}>
                                {editingProduct ? 'Editar producto' : 'Nuevo producto'}
                            </Text>

                            <Text style={styles.inputLabel}>
                                Nombre del producto
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Ej. Ramo de rosas"
                                placeholderTextColor={COLORS.muted}
                                value={form.title}
                                onChangeText={value => updateField('title', value)}
                            />

                            <Text style={styles.inputLabel}>
                                Descripción
                            </Text>

                            <TextInput
                                style={[styles.input, styles.multilineInput]}
                                placeholder="Descripción del producto"
                                placeholderTextColor={COLORS.muted}
                                value={form.description}
                                onChangeText={value => updateField('description', value)}
                                multiline
                            />

                            <Text style={styles.inputLabel}>
                                Categoría
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Ej. Ramos"
                                placeholderTextColor={COLORS.muted}
                                value={form.category}
                                onChangeText={value => updateField('category', value)}
                            />

                            <Text style={styles.inputLabel}>
                                Precio (S/)
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Ej. 59.90"
                                placeholderTextColor={COLORS.muted}
                                value={form.price}
                                onChangeText={value => updateField('price', value)}
                                keyboardType="decimal-pad"
                            />

                            <Text style={styles.inputLabel}>
                                URL de la imagen
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="https://..."
                                placeholderTextColor={COLORS.muted}
                                value={form.thumbnail}
                                onChangeText={value => updateField('thumbnail', value)}
                                autoCapitalize="none"
                                keyboardType="url"
                            />

                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    saving && styles.disabledButton,
                                ]}
                                onPress={handleSave}
                                disabled={saving}
                                activeOpacity={0.85}
                            >
                                {saving ? (
                                    <ActivityIndicator color={COLORS.white} />
                                ) : (
                                    <Text style={styles.saveButtonText}>
                                        {editingProduct ? 'Guardar cambios' : 'Crear producto'}
                                    </Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setModalVisible(false)}
                                disabled={saving}
                            >
                                <Text style={styles.cancelButtonText}>
                                    Cancelar
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    backButton: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: COLORS.pink,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    backText: {
        color: COLORS.burgundy,
        fontSize: 30,
        lineHeight: 34,
    },
    headerText: {
        flex: 1,
    },
    brand: {
        color: COLORS.dark,
        fontSize: 20,
        fontWeight: '900',
    },
    brandHighlight: {
        color: COLORS.burgundy,
    },
    subtitle: {
        color: COLORS.secondary,
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1.2,
        marginTop: 3,
    },
    heading: {
        paddingHorizontal: 20,
        paddingTop: 22,
        paddingBottom: 14,
    },
    title: {
        color: COLORS.dark,
        fontSize: 23,
        fontWeight: '900',
    },
    descriptionHeading: {
        color: COLORS.secondary,
        fontSize: 12,
        lineHeight: 18,
        marginTop: 6,
    },
    addButton: {
        backgroundColor: COLORS.burgundy,
        borderRadius: 11,
        paddingVertical: 13,
        alignItems: 'center',
        marginTop: 15,
    },
    addButtonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '900',
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    productCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
        marginBottom: 12,
    },
    productImage: {
        width: 105,
        height: 115,
        borderRadius: 12,
        backgroundColor: COLORS.pink,
    },
    productInfo: {
        flex: 1,
        marginLeft: 13,
        justifyContent: 'center',
    },
    category: {
        color: COLORS.burgundy,
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'capitalize',
    },
    productName: {
        color: COLORS.dark,
        fontSize: 14,
        fontWeight: '900',
        marginTop: 5,
    },
    description: {
        color: COLORS.secondary,
        fontSize: 10,
        lineHeight: 15,
        marginTop: 4,
    },
    price: {
        color: COLORS.burgundy,
        fontSize: 16,
        fontWeight: '900',
        marginTop: 7,
    },
    actions: {
        flexDirection: 'row',
        marginTop: 10,
        gap: 8,
    },
    editButton: {
        backgroundColor: '#F3F0F2',
        borderRadius: 8,
        paddingHorizontal: 13,
        paddingVertical: 8,
    },
    deleteButton: {
        backgroundColor: '#F8E8EC',
        borderRadius: 8,
        paddingHorizontal: 13,
        paddingVertical: 8,
    },
    actionText: {
        color: COLORS.burgundy,
        fontSize: 10,
        fontWeight: '900',
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 28,
    },
    message: {
        color: COLORS.secondary,
        fontSize: 13,
        marginTop: 12,
        textAlign: 'center',
    },
    errorTitle: {
        color: COLORS.dark,
        fontSize: 17,
        fontWeight: '900',
        textAlign: 'center',
    },
    errorMessage: {
        color: COLORS.secondary,
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 18,
        marginTop: 8,
    },
    retryButton: {
        backgroundColor: COLORS.burgundy,
        borderRadius: 11,
        paddingHorizontal: 24,
        paddingVertical: 12,
        marginTop: 18,
    },
    retryText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: '900',
    },
    modalBackground: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        padding: 18,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 20,
        maxHeight: '90%',
    },
    modalTitle: {
        color: COLORS.dark,
        fontSize: 21,
        fontWeight: '900',
        marginBottom: 18,
    },
    inputLabel: {
        color: COLORS.dark,
        fontSize: 12,
        fontWeight: '800',
        marginBottom: 7,
        marginTop: 12,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 11,
        color: COLORS.dark,
        fontSize: 13,
        backgroundColor: COLORS.background,
    },
    multilineInput: {
        minHeight: 75,
        textAlignVertical: 'top',
    },
    saveButton: {
        backgroundColor: COLORS.burgundy,
        borderRadius: 11,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 22,
    },
    disabledButton: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '900',
    },
    cancelButton: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 11,
        paddingVertical: 13,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 5,
    },
    cancelButtonText: {
        color: COLORS.secondary,
        fontSize: 13,
        fontWeight: '800',
    },
});

export default CatalogScreen;
