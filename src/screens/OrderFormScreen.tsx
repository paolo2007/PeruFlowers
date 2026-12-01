
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
} from 'react-native';

import type {
  Order,
  OrderPriority,
  OrderStatus,
} from '../types/Order';

import { getProducts } from '../services/productService';
import type { Product } from '../services/productService';

type OrderWithPhone = Order & {
  phone?: string;
};

type Props = {
  initialOrder?: OrderWithPhone;
  onSave: (order: Order) => Promise<void>;
  onCancel: () => void;
};

const COLORS = {
  background: '#FAF4F1',
  burgundy: '#813B55',
  dark: '#422D36',
  secondary: '#927D84',
  white: '#FFFFFF',
  pink: '#FFF3F5',
  border: '#F0E5E2',
  red: '#B42318',
  green: '#287747',
  greenBg: '#E8F5EC',
  amber: '#98651D',
  amberBg: '#FFF3E0',
};

const statuses: OrderStatus[] = [
  'Pendiente',
  'En preparación',
  'Entregado',
  'Cancelado',
];

const priorities: OrderPriority[] = ['Baja', 'Media', 'Alta'];

const monthNames = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const generateOrderId = () => {
  const number = Math.floor(10000 + Math.random() * 90000);
  return `PF-${number}`;
};

const pad = (value: number) => String(value).padStart(2, '0');

const OrderFormScreen = ({
  initialOrder,
  onSave,
  onCancel,
}: Props) => {
  const [customerName, setCustomerName] = useState(
    initialOrder?.customerName ?? '',
  );

  const [phone, setPhone] = useState(
    initialOrder?.phone ?? '',
  );

  // Catálogo SQLite
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productLoadError, setProductLoadError] = useState('');

  const [flowerProduct, setFlowerProduct] = useState(
    initialOrder?.flowerProduct ?? '',
  );

  const [quantity, setQuantity] = useState(
    String(initialOrder?.quantity ?? 1),
  );

  const [unitPrice, setUnitPrice] = useState(
    String(initialOrder?.unitPrice ?? ''),
  );

  const [status, setStatus] = useState<OrderStatus>(
    initialOrder?.status ?? 'Pendiente',
  );

  const [priority, setPriority] = useState<OrderPriority>(
    initialOrder?.priority ?? 'Media',
  );

  const [notes, setNotes] = useState(
    initialOrder?.notes ?? '',
  );

  const [deliveryDate, setDeliveryDate] = useState(
    initialOrder?.deliveryDate ?? '',
  );

  const [deliveryTime, setDeliveryTime] = useState(
    initialOrder?.deliveryTime ?? '',
  );

  const [deliveryLocation, setDeliveryLocation] = useState(
    initialOrder?.deliveryLocation ?? '',
  );

  // Modales
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Mes mostrado en el calendario
  const [calendarMonth, setCalendarMonth] = useState(() => {
    if (initialOrder?.deliveryDate) {
      const [year, month] = initialOrder.deliveryDate
        .split('-')
        .map(Number);

      return new Date(year, month - 1, 1);
    }

    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  // Hora temporal del selector
  const [selectedHour, setSelectedHour] = useState(() => {
    if (initialOrder?.deliveryTime) {
      return Number(initialOrder.deliveryTime.split(':')[0]);
    }

    return 12;
  });

  const [selectedMinute, setSelectedMinute] = useState(() => {
    if (initialOrder?.deliveryTime) {
      return Number(initialOrder.deliveryTime.split(':')[1]);
    }

    return 0;
  });

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const total =
    (Number(quantity) || 0) * (Number(unitPrice) || 0);

  // Cargar catálogo desde SQLite
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        setLoadingProducts(true);
        setProductLoadError('');

        const data = await getProducts();

        if (active) {
          setProducts(data);
        }
      } catch (error) {
        console.error('Error al cargar productos:', error);

        if (active) {
          setProductLoadError(
            'No se pudo cargar el catálogo de productos.',
          );
        }
      } finally {
        if (active) {
          setLoadingProducts(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const updateError = (field: string) => {
    setErrors(prev => ({
      ...prev,
      [field]: '',
    }));
  };

  const changeQuantity = (amount: number) => {
    const current = Number(quantity) || 0;

    setQuantity(String(Math.max(1, current + amount)));
    updateError('quantity');
  };

  // Seleccionar producto del catálogo
  const selectProduct = (product: Product) => {
    setFlowerProduct(product.title);
    setUnitPrice(String(product.price));

    updateError('flowerProduct');
    updateError('unitPrice');
  };

  // Formato de fecha para SQLite
  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${pad(month)}-${pad(day)}`;
  };

  // Fecha visible DD/MM/YYYY
  const formatDateDisplay = (date: string) => {
    if (!date) return '';

    const [year, month, day] = date.split('-');

    return `${day}/${month}/${year}`;
  };

  // Abrir calendario
  const openDatePicker = () => {
    if (deliveryDate) {
      const [year, month] = deliveryDate.split('-').map(Number);
      setCalendarMonth(new Date(year, month - 1, 1));
    } else {
      const today = new Date();
      setCalendarMonth(
        new Date(today.getFullYear(), today.getMonth(), 1),
      );
    }

    setShowDatePicker(true);
  };

  // Cambiar mes
  const changeMonth = (amount: number) => {
    setCalendarMonth(prev =>
      new Date(
        prev.getFullYear(),
        prev.getMonth() + amount,
        1,
      ),
    );
  };

  // Días del calendario
  const getCalendarDays = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const adjustedFirstDay = (firstDay + 6) % 7;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days: (number | null)[] = [];

    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  };

  // Seleccionar día
  const selectDate = (day: number) => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth() + 1;

    const selected = new Date(year, month - 1, day);
    const today = new Date();

    today.setHours(0, 0, 0, 0);
    selected.setHours(0, 0, 0, 0);

    if (selected < today) {
      Alert.alert(
        'Fecha no válida',
        'No puedes seleccionar una fecha anterior a hoy.',
      );
      return;
    }

    setDeliveryDate(formatDate(year, month, day));
    updateError('deliveryDate');
    setShowDatePicker(false);
  };

  // Abrir selector de hora
  const openTimePicker = () => {
    if (deliveryTime) {
      const [hours, minutes] = deliveryTime.split(':').map(Number);

      setSelectedHour(hours);
      setSelectedMinute(minutes);
    } else {
      setSelectedHour(12);
      setSelectedMinute(0);
    }

    setShowTimePicker(true);
  };

  // Confirmar hora
  const confirmTime = () => {
    setDeliveryTime(
      `${pad(selectedHour)}:${pad(selectedMinute)}`,
    );

    updateError('deliveryTime');
    setShowTimePicker(false);
  };
  const isValidGoogleMapsLink = (value: string) => {
    return /^https?:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(
      value.trim(),
    );
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (customerName.trim().length < 3) {
      newErrors.customerName =
        'Ingresa un nombre de al menos 3 caracteres.';
    }

    if (!/^9\d{8}$/.test(phone.trim())) {
      newErrors.phone =
        'Ingresa un celular peruano válido de 9 dígitos.';
    }

    if (
      !products.some(
        product => product.title === flowerProduct,
      )
    ) {
      newErrors.flowerProduct =
        'Selecciona un producto válido del catálogo.';
    }

    if (!/^[1-9]\d*$/.test(quantity)) {
      newErrors.quantity =
        'La cantidad debe ser mayor que 0.';
    }

    if (
      !/^\d+(\.\d{1,2})?$/.test(unitPrice.trim()) ||
      Number(unitPrice) <= 0
    ) {
      newErrors.unitPrice =
        'El precio del producto no es válido.';
    }

    // Validar fecha
    const dateMatch = deliveryDate.match(
      /^(\d{4})-(\d{2})-(\d{2})$/,
    );

    if (!dateMatch) {
      newErrors.deliveryDate =
        'Selecciona una fecha de entrega.';
    } else {
      const [, year, month, day] = dateMatch;

      const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
      );

      if (
        date.getFullYear() !== Number(year) ||
        date.getMonth() !== Number(month) - 1 ||
        date.getDate() !== Number(day)
      ) {
        newErrors.deliveryDate =
          'Selecciona una fecha válida.';
      }
    }

    // Validar hora
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(deliveryTime)) {
      newErrors.deliveryTime =
        'Selecciona una hora válida.';
    }
    if (
      deliveryLocation.trim() &&
      !isValidGoogleMapsLink(deliveryLocation)
    ) {
      newErrors.deliveryLocation =
        'Ingresa un enlace válido de Google Maps.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (saving) return;

    if (!validateForm()) {
      Alert.alert(
        'Revisa tu pedido',
        'Completa correctamente los campos señalados.',
      );
      return;
    }

    const now = new Date().toISOString();

    const order: Order & { phone: string } = {
      id: initialOrder?.id ?? generateOrderId(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      flowerProduct,
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      status,
      priority,
      deliveryDate,
      deliveryTime,
      deliveryLocation: deliveryLocation.trim(),
      notes: notes.trim(),
      createdAt: initialOrder?.createdAt ?? now,
      updatedAt: now,
    };

    try {
      setSaving(true);

      await onSave(order);

      Alert.alert(
        initialOrder
          ? '¡Pedido actualizado!'
          : '¡Pedido registrado!',
        initialOrder
          ? 'Los cambios se guardaron correctamente.'
          : 'Tu nuevo pedido se registró correctamente.',
        [
          {
            text: 'Aceptar',
            onPress: onCancel,
          },
        ],
      );
    } catch (error) {
      console.error('Error al guardar pedido:', error);

      Alert.alert(
        'No se pudo guardar',
        'Ocurrió un problema. Inténtalo nuevamente.',
      );
    } finally {
      setSaving(false);
    }
  };

  const renderError = (field: string) => {
    if (!errors[field]) return null;

    return (
      <Text style={styles.errorText}>
        ⚠ {errors[field]}
      </Text>
    );
  };

  const renderSectionHeader = (
    number: string,
    title: string,
    subtitle: string,
  ) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionNumber}>
        <Text style={styles.sectionNumberText}>
          {number}
        </Text>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );

  const calendarDays = getCalendarDays();

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.brand}>PERUFLOWERS</Text>

          <Text style={styles.title}>
            {initialOrder
              ? 'Editar pedido'
              : 'Crear nuevo pedido'}
          </Text>

          <Text style={styles.subtitle}>
            {initialOrder
              ? 'Actualiza los datos de tu pedido floral.'
              : 'Registra un pedido especial para tus clientes.'}
          </Text>
        </View>

        {/* SECCIÓN 01: DATOS DEL CLIENTE */}
        <View style={styles.card}>
          {renderSectionHeader(
            '01',
            'Datos del cliente',
            'Información de contacto',
          )}

          <Text style={styles.label}>Nombre completo</Text>

          <View
            style={[
              styles.inputContainer,
              errors.customerName && styles.inputError,
            ]}
          >
            <Text style={styles.inputIcon}>👤</Text>

            <TextInput
              style={styles.input}
              placeholder="Ej. María López"
              placeholderTextColor="#A18A92"
              value={customerName}
              onChangeText={value => {
                setCustomerName(value);
                updateError('customerName');
              }}
            />
          </View>

          {renderError('customerName')}

          <Text style={styles.label}>Número de celular</Text>

          <View
            style={[
              styles.inputContainer,
              errors.phone && styles.inputError,
            ]}
          >
            <Text style={styles.inputIcon}>📱</Text>

            <Text style={styles.countryCode}>+51</Text>

            <TextInput
              style={styles.input}
              placeholder="987 654 321"
              placeholderTextColor="#A18A92"
              keyboardType="number-pad"
              maxLength={9}
              value={phone}
              onChangeText={value => {
                setPhone(value.replace(/\D/g, ''));
                updateError('phone');
              }}
            />
          </View>

          {renderError('phone')}
        </View>

        {/* SECCIÓN 02: PRODUCTOS DEL CATÁLOGO */}
        <View style={styles.card}>
          {renderSectionHeader(
            '02',
            'Elige tus flores',
            'Selecciona un producto del catálogo',
          )}

          {loadingProducts ? (
            <Text style={styles.productDescription}>
              Cargando productos del catálogo...
            </Text>
          ) : productLoadError ? (
            <Text style={styles.errorText}>
              {productLoadError}
            </Text>
          ) : products.length === 0 ? (
            <Text style={styles.productDescription}>
              No hay productos registrados en el catálogo.
            </Text>
          ) : (
            <View style={styles.productGrid}>
              {products.map(product => {
                const selected =
                  flowerProduct === product.title;

                return (
                  <TouchableOpacity
                    key={product.id}
                    activeOpacity={0.75}
                    style={[
                      styles.productOption,
                      selected && styles.productSelected,
                    ]}
                    onPress={() => selectProduct(product)}
                  >
                    <Image
                      source={{ uri: product.thumbnail }}
                      style={styles.productImage}
                      resizeMode="cover"
                      onError={() =>
                        console.log(
                          'Error al cargar imagen:',
                          product.thumbnail,
                        )
                      }
                    />

                    <Text
                      style={[
                        styles.productName,
                        selected && styles.selectedText,
                      ]}
                    >
                      {product.title}
                    </Text>

                    <Text style={styles.productDescription}>
                      {product.category}
                    </Text>

                    <Text style={styles.productPrice}>
                      S/ {Number(product.price).toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {renderError('flowerProduct')}

          <View style={styles.quantityPriceRow}>
            <View style={styles.quantityColumn}>
              <Text style={styles.label}>Cantidad</Text>

              <View style={styles.quantityControl}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => changeQuantity(-1)}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>

                <TextInput
                  style={styles.quantityValue}
                  keyboardType="number-pad"
                  value={quantity}
                  onChangeText={value => {
                    setQuantity(value.replace(/\D/g, ''));
                    updateError('quantity');
                  }}
                />

                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => changeQuantity(1)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>

              {renderError('quantity')}
            </View>

            <View style={styles.priceColumn}>
              <Text style={styles.label}>Precio por unidad</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.currency}>S/</Text>

                <Text style={styles.input}>
                  {unitPrice
                    ? Number(unitPrice).toFixed(2)
                    : 'Selecciona un producto'}
                </Text>
              </View>

              {renderError('unitPrice')}
            </View>
          </View>

          <View style={styles.totalContainer}>
            <View>
              <Text style={styles.totalLabel}>
                TOTAL DEL PEDIDO
              </Text>

              <Text style={styles.totalDescription}>
                {quantity || '0'} unidades · {flowerProduct || 'Sin producto'}
              </Text>
            </View>

            <Text style={styles.totalValue}>
              S/ {total.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* SECCIÓN 03: DETALLES Y ENTREGA */}
        <View style={styles.card}>
          {renderSectionHeader(
            '03',
            'Detalles del pedido',
            'Organiza y personaliza la entrega',
          )}

          {/* FECHA */}
          <Text style={styles.label}>
            📅 Fecha de entrega
          </Text>

          <TouchableOpacity
            activeOpacity={0.75}
            style={[
              styles.inputContainer,
              errors.deliveryDate && styles.inputError,
            ]}
            onPress={openDatePicker}
          >
            <Text style={styles.inputIcon}>📅</Text>

            <Text
              style={[
                styles.input,
                !deliveryDate && styles.placeholderText,
              ]}
            >
              {deliveryDate
                ? formatDateDisplay(deliveryDate)
                : 'Seleccionar fecha de entrega'}
            </Text>
          </TouchableOpacity>

          {renderError('deliveryDate')}

          {/* HORA */}
          <Text style={styles.label}>
            🕒 Hora de entrega
          </Text>

          <TouchableOpacity
            activeOpacity={0.75}
            style={[
              styles.inputContainer,
              errors.deliveryTime && styles.inputError,
            ]}
            onPress={openTimePicker}
          >
            <Text style={styles.inputIcon}>🕒</Text>

            <Text
              style={[
                styles.input,
                !deliveryTime && styles.placeholderText,
              ]}
            >
              {deliveryTime || 'Seleccionar hora de entrega'}
            </Text>
          </TouchableOpacity>

          {renderError('deliveryTime')}

          {/* UBICACIÓN DE GOOGLE MAPS */}
          <Text style={styles.label}>
            📍 Enlace de ubicación de entrega
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>📍</Text>

            <TextInput
              style={styles.input}
              placeholder="Pega aquí el enlace de Google Maps"
              placeholderTextColor="#A18A92"
              value={deliveryLocation}
              autoCapitalize="none"
              keyboardType="url"
              onChangeText={value => {
                setDeliveryLocation(value);
                updateError('deliveryLocation');
              }}
            />
          </View>

          {renderError('deliveryLocation')}

          <Text style={styles.productDescription}>
            Pega el enlace que te compartió el cliente.
          </Text>

          {deliveryLocation.trim() &&
            isValidGoogleMapsLink(deliveryLocation) && (
              <TouchableOpacity
                style={styles.modalConfirmButton}
                onPress={() =>
                  Linking.openURL(deliveryLocation.trim()).catch(() =>
                    Alert.alert(
                      'Error',
                      'No se pudo abrir el enlace de Google Maps.',
                    ),
                  )
                }
              >
                <Text style={styles.modalConfirmText}>
                  📍 Comprobar ubicación
                </Text>
              </TouchableOpacity>
            )}

          <Text style={styles.label}>Estado inicial</Text>

          <View style={styles.optionsContainer}>
            {statuses.map(item => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.optionButton,
                  status === item && styles.optionSelected,
                ]}
                onPress={() => setStatus(item)}
              >
                <Text
                  style={[
                    styles.optionText,
                    status === item && styles.selectedText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Nivel de prioridad</Text>

          <View style={styles.priorityContainer}>
            {priorities.map(item => {
              const selected = priority === item;

              const dotColor =
                item === 'Alta'
                  ? COLORS.red
                  : item === 'Media'
                    ? COLORS.amber
                    : COLORS.green;

              return (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.priorityOption,
                    selected && styles.optionSelected,
                  ]}
                  onPress={() => setPriority(item)}
                >
                  <View
                    style={[
                      styles.priorityDot,
                      { backgroundColor: dotColor },
                    ]}
                  />

                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.selectedText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>
            Observaciones (opcional)
          </Text>

          <TextInput
            style={styles.notesInput}
            placeholder="Ej. Entregar con tarjeta de felicitación..."
            placeholderTextColor="#A18A92"
            multiline
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {/* RESUMEN */}
        <View style={styles.footerSummary}>
          <Text style={styles.footerSummaryIcon}>🌷</Text>

          <View style={styles.footerSummaryText}>
            <Text style={styles.footerSummaryTitle}>
              ¡Un pedido lleno de amor!
            </Text>

            <Text style={styles.footerSummarySubtitle}>
              Verifica los datos antes de registrar.
            </Text>
          </View>
        </View>

        {/* BOTÓN GUARDAR */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            saving && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Text style={styles.saveButtonIcon}>
            {saving ? '⏳' : '✓'}
          </Text>

          <Text style={styles.saveButtonText}>
            {saving
              ? 'Guardando pedido...'
              : initialOrder
                ? 'Guardar cambios'
                : 'Registrar pedido'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onCancel}
          disabled={saving}
        >
          <Text style={styles.cancelButtonText}>
            Cancelar
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          PERUFLOWERS · FLORES CON AMOR 🌸
        </Text>
      </ScrollView>

      {/* MODAL CALENDARIO */}
      <Modal
        visible={showDatePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModal}>
            <Text style={styles.modalTitle}>
              Seleccionar fecha
            </Text>

            <Text style={styles.modalSubtitle}>
              Elige el día de entrega de tu pedido
            </Text>

            <View style={styles.calendarHeader}>
              <TouchableOpacity
                style={styles.monthButton}
                onPress={() => changeMonth(-1)}
              >
                <Text style={styles.monthButtonText}>‹</Text>
              </TouchableOpacity>

              <Text style={styles.monthTitle}>
                {monthNames[calendarMonth.getMonth()]}{' '}
                {calendarMonth.getFullYear()}
              </Text>

              <TouchableOpacity
                style={styles.monthButton}
                onPress={() => changeMonth(1)}
              >
                <Text style={styles.monthButtonText}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.calendarGrid}>
              {weekDays.map(day => (
                <View key={day} style={styles.calendarCell}>
                  <Text style={styles.weekDayText}>{day}</Text>
                </View>
              ))}

              {calendarDays.map((day, index) => {
                if (day === null) {
                  return (
                    <View
                      key={`empty-${index}`}
                      style={styles.calendarCell}
                    />
                  );
                }

                const year = calendarMonth.getFullYear();
                const month = calendarMonth.getMonth() + 1;

                const dateValue = formatDate(year, month, day);

                const selected = deliveryDate === dateValue;

                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const currentDay = new Date(year, month - 1, day);
                currentDay.setHours(0, 0, 0, 0);

                const disabled = currentDay < today;

                return (
                  <View key={dateValue} style={styles.calendarCell}>
                    <TouchableOpacity
                      disabled={disabled}
                      activeOpacity={0.7}
                      style={[
                        styles.dayButton,
                        selected && styles.selectedDayButton,
                        disabled && styles.disabledDayButton,
                      ]}
                      onPress={() => selectDate(day)}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          selected && styles.selectedDayText,
                          disabled && styles.disabledDayText,
                        ]}
                      >
                        {day}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL SELECTOR DE HORA */}
      <Modal
        visible={showTimePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTimePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModal}>
            <Text style={styles.modalTitle}>
              Seleccionar hora
            </Text>

            <Text style={styles.modalSubtitle}>
              Elige la hora de entrega
            </Text>

            <View style={styles.timeDisplay}>
              <Text style={styles.timeDisplayText}>
                {pad(selectedHour)}:{pad(selectedMinute)}
              </Text>
              <Text style={styles.timeDisplayCaption}>
                Formato de 24 horas
              </Text>
            </View>

            <View style={styles.timeSelectors}>
              {/* HORAS */}
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnTitle}>HORA</Text>

                <TouchableOpacity
                  style={styles.timeArrow}
                  onPress={() =>
                    setSelectedHour(prev => (prev + 1) % 24)
                  }
                >
                  <Text style={styles.timeArrowText}>+</Text>
                </TouchableOpacity>

                <Text style={styles.timeNumber}>
                  {pad(selectedHour)}
                </Text>

                <TouchableOpacity
                  style={styles.timeArrow}
                  onPress={() =>
                    setSelectedHour(prev => (prev + 23) % 24)
                  }
                >
                  <Text style={styles.timeArrowText}>−</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.timeSeparator}>:</Text>

              {/* MINUTOS */}
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnTitle}>MINUTOS</Text>

                <TouchableOpacity
                  style={styles.timeArrow}
                  onPress={() =>
                    setSelectedMinute(prev => (prev + 1) % 60)
                  }
                >
                  <Text style={styles.timeArrowText}>+</Text>
                </TouchableOpacity>

                <Text style={styles.timeNumber}>
                  {pad(selectedMinute)}
                </Text>

                <TouchableOpacity
                  style={styles.timeArrow}
                  onPress={() =>
                    setSelectedMinute(prev => (prev + 59) % 60)
                  }
                >
                  <Text style={styles.timeArrowText}>−</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowTimePicker(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmButton}
                onPress={confirmTime}
              >
                <Text style={styles.modalConfirmText}>
                  Confirmar hora
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  productImage: {
    width: '100%',
    height: 105,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#F5E9ED',
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 35,
  },
  header: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 23,
  },
  brand: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 3,
    color: COLORS.burgundy,
    marginBottom: 7,
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    color: COLORS.dark,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 6,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 17,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
  },
  sectionNumber: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.pink,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  sectionNumberText: {
    color: COLORS.burgundy,
    fontSize: 12,
    fontWeight: '900',
  },
  sectionHeading: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.dark,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.dark,
    marginBottom: 7,
    marginTop: 13,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFCFB',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    minHeight: 49,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 7,
    color: COLORS.dark,
    fontSize: 13,
  },
  placeholderText: {
    color: '#A18A92',
  },
  inputIcon: {
    fontSize: 17,
    marginRight: 5,
  },
  countryCode: {
    fontSize: 13,
    color: COLORS.burgundy,
    fontWeight: '900',
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    paddingRight: 10,
  },
  currency: {
    fontSize: 13,
    color: COLORS.burgundy,
    fontWeight: '900',
  },
  inputError: {
    borderColor: COLORS.red,
  },
  errorText: {
    color: COLORS.red,
    fontSize: 10,
    marginTop: 5,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginTop: 4,
  },
  productOption: {
    width: '48%',
    minHeight: 112,
    backgroundColor: '#FFFCFB',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  productSelected: {
    backgroundColor: COLORS.pink,
    borderColor: COLORS.burgundy,
    borderWidth: 1.5,
  },
  productName: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.dark,
    textAlign: 'center',
  },
  productDescription: {
    fontSize: 9,
    color: COLORS.secondary,
    marginTop: 3,
    textAlign: 'center',
  },
  productPrice: {
    fontSize: 11,
    color: COLORS.burgundy,
    fontWeight: '900',
    marginTop: 5,
  },
  selectedText: {
    color: COLORS.burgundy,
    fontWeight: '900',
  },
  quantityPriceRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  quantityColumn: {
    flex: 0.9,
  },
  priceColumn: {
    flex: 1.1,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFCFB',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    height: 49,
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  quantityButton: {
    width: 31,
    height: 35,
    borderRadius: 9,
    backgroundColor: COLORS.pink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.burgundy,
  },
  quantityValue: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.dark,
    fontSize: 15,
    fontWeight: '900',
    padding: 0,
  },
  totalContainer: {
    backgroundColor: COLORS.pink,
    borderRadius: 14,
    padding: 16,
    marginTop: 19,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F5E1E7',
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.secondary,
  },
  totalDescription: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 5,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.burgundy,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  optionButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#FFFCFB',
  },
  optionSelected: {
    backgroundColor: COLORS.pink,
    borderColor: COLORS.burgundy,
  },
  optionText: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 11,
    backgroundColor: '#FFFCFB',
  },
  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  notesInput: {
    minHeight: 90,
    backgroundColor: '#FFFCFB',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 13,
    color: COLORS.dark,
    fontSize: 12,
  },
  footerSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 13,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  footerSummaryIcon: {
    fontSize: 27,
    marginRight: 11,
  },
  footerSummaryText: {
    flex: 1,
  },
  footerSummaryTitle: {
    fontSize: 12,
    color: COLORS.dark,
    fontWeight: '900',
  },
  footerSummarySubtitle: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 3,
  },
  saveButton: {
    backgroundColor: COLORS.burgundy,
    borderRadius: 14,
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    elevation: 2,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonIcon: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '900',
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '900',
  },
  cancelButton: {
    alignItems: 'center',
    padding: 14,
    marginTop: 3,
  },
  cancelButtonText: {
    color: COLORS.secondary,
    fontWeight: '800',
    fontSize: 12,
  },
  footer: {
    textAlign: 'center',
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 13,
  },

  // ESTILOS DE LOS MODALES
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(40, 25, 32, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pickerModal: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.dark,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 18,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  monthButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.pink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthButtonText: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.burgundy,
    marginTop: -3,
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.dark,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: '14.2857%',
    height: 43,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.secondary,
  },
  dayButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedDayButton: {
    backgroundColor: COLORS.burgundy,
  },
  disabledDayButton: {
    opacity: 0.3,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.dark,
  },
  selectedDayText: {
    color: COLORS.white,
    fontWeight: '900',
  },
  disabledDayText: {
    color: COLORS.secondary,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },
  modalCancelButton: {
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 11,
    backgroundColor: '#F6F0EF',
  },
  modalCancelText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '800',
  },
  modalConfirmButton: {
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 11,
    backgroundColor: COLORS.burgundy,
  },
  modalConfirmText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '900',
  },
  timeDisplay: {
    backgroundColor: COLORS.pink,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
  },
  timeDisplayText: {
    fontSize: 38,
    fontWeight: '900',
    color: COLORS.burgundy,
  },
  timeDisplayCaption: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 4,
  },
  timeSelectors: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 25,
  },
  timeColumn: {
    alignItems: 'center',
    gap: 8,
  },
  timeColumnTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.secondary,
    marginBottom: 5,
  },
  timeArrow: {
    width: 43,
    height: 36,
    backgroundColor: COLORS.pink,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeArrowText: {
    color: COLORS.burgundy,
    fontSize: 22,
    fontWeight: '900',
  },
  timeNumber: {
    fontSize: 27,
    fontWeight: '900',
    color: COLORS.dark,
  },
  timeSeparator: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.burgundy,
    marginTop: 24,
  },
});

export default OrderFormScreen;
