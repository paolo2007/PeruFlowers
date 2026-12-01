import React, { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
} from 'react-native';

import type {
  Order,
  OrderPriority,
  OrderStatus,
} from '../types/Order';

import type { Product } from '../services/productService';
import { getProducts } from '../services/productService';
import StatusBadge from './StatusBadge';

type Props = {
  order: Order;
  onPress: () => void;
  onUpdateStatus: (status: OrderStatus) => void;
};

const OrderCard = ({
  order,
  onPress,
  onUpdateStatus,
}: Props) => {
  const priority: OrderPriority = order.priority ?? 'Media';

  const [productImage, setProductImage] = useState<string | null>(null);
  const [showStatusOptions, setShowStatusOptions] = useState(false);

  const statuses: OrderStatus[] = [
    'Pendiente',
    'En preparación',
    'Entregado',
    'Cancelado',
  ];

  const flowerIcons: Record<string, string> = {
    Rosas: '🌹',
    Girasoles: '🌻',
    Tulipanes: '🌷',
    'Ramo mixto': '💐',
    Orquídeas: '🪻',
  };

  const flowerIcon = flowerIcons[order.flowerProduct] ?? '🌸';

  useEffect(() => {
    const loadProductImage = async () => {
      try {
        const products: Product[] = await getProducts();

        const product = products.find(
          item =>
            item.title.trim().toLowerCase() ===
            order.flowerProduct.trim().toLowerCase(),
        );

        setProductImage(product?.thumbnail ?? null);
      } catch (error) {
        console.log('Error al cargar imagen del pedido:', error);
      }
    };

    loadProductImage();
  }, [order.flowerProduct]);

  const confirmStatusChange = (newStatus: OrderStatus) => {
    setShowStatusOptions(false);

    if (newStatus === order.status) {
      return;
    }

    Alert.alert(
      'Confirmar cambio de estado',
      `¿Deseas cambiar el estado del pedido #${order.id} a "${newStatus}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Confirmar',
          onPress: () => onUpdateStatus(newStatus),
        },
      ],
    );
  };

  const priorityColors = {
    Alta: {
      text: '#B42318',
      background: '#FDECEC',
    },
    Media: {
      text: '#98651D',
      background: '#FFF3E0',
    },
    Baja: {
      text: '#287747',
      background: '#E8F5EC',
    },
  };

  return (
    <View style={styles.card}>
      {/* ENCABEZADO */}
      <View style={styles.header}>
        <View style={styles.orderIdContainer}>
          <Text style={styles.orderIdLabel}>PEDIDO</Text>
          <Text style={styles.orderId}>#{order.id}</Text>
        </View>

        <View
          style={[
            styles.priorityBadge,
            { backgroundColor: priorityColors[priority].background },
          ]}
        >
          <View
            style={[
              styles.priorityDot,
              { backgroundColor: priorityColors[priority].text },
            ]}
          />

          <Text
            style={[
              styles.priorityText,
              { color: priorityColors[priority].text },
            ]}
          >
            {priority}
          </Text>
        </View>
      </View>

      {/* PRODUCTO */}
      <View style={styles.productSection}>
        <View style={styles.flowerContainer}>
          {productImage ? (
            <Image
              source={{ uri: productImage }}
              style={styles.flowerImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.flowerIcon}>{flowerIcon}</Text>
          )}
        </View>

        <View style={styles.productInfo}>
          <Text style={styles.productLabel}>PRODUCTO FLORAL</Text>

          <Text style={styles.product}>
            {order.flowerProduct}
          </Text>

          <Text style={styles.customer}>
            {order.customerName}
          </Text>
        </View>
      </View>

      {/* CANTIDAD Y TOTAL */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>CANTIDAD</Text>

          <Text style={styles.detailValue}>
            {order.quantity} unidades
          </Text>
        </View>

        <View style={styles.detailDivider} />

        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>TOTAL DEL PEDIDO</Text>

          <Text style={styles.price}>
            S/ {(order.quantity * order.unitPrice).toFixed(2)}
          </Text>
        </View>
      </View>

      {/* FECHA Y HORA DE ENTREGA */}
      <View style={styles.deliveryContainer}>
        <View style={styles.deliveryItem}>
          <Text style={styles.deliveryIcon}>📅</Text>

          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryLabel}>
              FECHA DE ENTREGA
            </Text>

            <Text style={styles.deliveryValue}>
              {order.deliveryDate || 'Sin programar'}
            </Text>
          </View>
        </View>

        <View style={styles.deliveryDivider} />

        <View style={styles.deliveryItem}>
          <Text style={styles.deliveryIcon}>🕒</Text>

          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryLabel}>
              HORA DE ENTREGA
            </Text>

            <Text style={styles.deliveryValue}>
              {order.deliveryTime || 'Sin programar'}
            </Text>
          </View>
        </View>
      </View>

      {/* PIE DE TARJETA */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.statusLabel}>ESTADO ACTUAL</Text>

          <View style={styles.statusContainer}>
            <StatusBadge status={order.status} />
          </View>
        </View>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={onPress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Ver detalle del pedido ${order.id}`}
        >
          <Text style={styles.action}>Ver detalle</Text>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* CAMBIAR ESTADO */}
      <TouchableOpacity
        style={styles.changeStatusButton}
        onPress={() => setShowStatusOptions(!showStatusOptions)}
        activeOpacity={0.8}
        accessibilityRole="button"
      >
        <Text style={styles.changeStatusText}>
          {showStatusOptions ? 'Cerrar opciones' : 'Cambiar estado'}
        </Text>
      </TouchableOpacity>

      {/* OPCIONES DE ESTADO */}
      {showStatusOptions && (
        <View style={styles.statusOptions}>
          {statuses.map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusOption,
                order.status === status && styles.selectedStatusOption,
              ]}
              onPress={() => confirmStatusChange(status)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.statusOptionText,
                  order.status === status && styles.selectedStatusText,
                ]}
              >
                {status}
                {order.status === status ? ' ✓' : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#F0E5E2',
    elevation: 2,
    shadowColor: '#422D36',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  orderIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  orderIdLabel: {
    color: '#A18A92',
    fontSize: 7,
    fontWeight: '600',
    letterSpacing: 0.4,
  },

  orderId: {
    color: '#813B55',
    fontSize: 8,
    fontWeight: '600',
  },

  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },

  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 6,
  },

  priorityText: {
    fontSize: 11,
    fontWeight: '800',
  },

  productSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  flowerContainer: {
    width: 61,
    height: 61,
    borderRadius: 17,
    backgroundColor: '#FFF3F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
    overflow: 'hidden',
  },

  flowerIcon: {
    fontSize: 30,
  },

  flowerImage: {
    width: '100%',
    height: '100%',
    borderRadius: 17,
  },

  productInfo: {
    flex: 1,
  },

  productLabel: {
    color: '#A18A92',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },

  product: {
    color: '#422D36',
    fontSize: 17,
    fontWeight: '900',
  },

  customer: {
    color: '#927D84',
    fontSize: 12,
    marginTop: 5,
  },

  detailsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF3F5',
    borderRadius: 13,
    padding: 13,
    marginBottom: 12,
    alignItems: 'center',
  },

  detailItem: {
    flex: 1,
  },

  detailDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#F0E5E2',
    marginHorizontal: 12,
  },

  detailLabel: {
    color: '#A18A92',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 6,
  },

  detailValue: {
    color: '#422D36',
    fontSize: 13,
    fontWeight: '700',
  },

  price: {
    color: '#813B55',
    fontSize: 18,
    fontWeight: '900',
  },

  deliveryContainer: {
    backgroundColor: '#FAF4F1',
    borderRadius: 13,
    padding: 12,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },

  deliveryItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  deliveryIcon: {
    fontSize: 19,
    marginRight: 7,
  },

  deliveryInfo: {
    flex: 1,
  },

  deliveryLabel: {
    color: '#A18A92',
    fontSize: 8,
    fontWeight: '800',
    marginBottom: 5,
  },

  deliveryValue: {
    color: '#813B55',
    fontSize: 11,
    fontWeight: '900',
  },

  deliveryDivider: {
    width: 1,
    height: 35,
    backgroundColor: '#F0E5E2',
    marginHorizontal: 9,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: '#F0E5E2',
  },

  statusLabel: {
    color: '#A18A92',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 7,
  },

  statusContainer: {
    alignItems: 'flex-start',
  },

  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3F5',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#F0E5E2',
  },

  action: {
    color: '#813B55',
    fontSize: 11,
    fontWeight: '800',
  },

  actionArrow: {
    color: '#813B55',
    fontSize: 19,
    marginLeft: 5,
    marginTop: -2,
  },

  changeStatusButton: {
    marginTop: 12,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#813B55',
  },

  changeStatusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  statusOptions: {
    marginTop: 10,
    gap: 7,
  },

  statusOption: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: '#FAF4F1',
    borderWidth: 1,
    borderColor: '#F0E5E2',
  },

  selectedStatusOption: {
    backgroundColor: '#FFF3F5',
    borderColor: '#813B55',
  },

  statusOptionText: {
    color: '#927D84',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },

  selectedStatusText: {
    color: '#813B55',
  },
});

export default OrderCard;