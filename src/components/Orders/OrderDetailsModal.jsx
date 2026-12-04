'use client';

import { useState } from 'react';
import { AlertTriangle, Package, Trash2, Pencil } from 'lucide-react';
import { Button } from '../ui/button';
import {
    Modal,
    ModalBody,
    ModalClose,
    ModalContent,
    ModalDescription,
    ModalFooter,
    ModalHeader,
    ModalTitle,
    ModalTrigger,
} from '../ui/modal';
import { OrderEditModal } from './OrderEditModal';

import { cn } from '../../../utils/helper';

const orderStatusStyles = {
    cancelled: 'bg-rose-50 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400',
    delivered:
        'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400',
    confirmed:
        'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    shipped:
        'bg-purple-50 text-purple-600 dark:bg-purple-950/80 dark:text-purple-400',
    processing: 'bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400',
    pending:
        'bg-amber-50 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400',
};

const paymentStatusStyles = {
    paid: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400',
    pending:
        'bg-amber-50 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400',
    failed: 'bg-rose-50 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400',
    refunded: 'bg-muted text-muted-foreground',
};

// helper function
function money(amount) {
    return `$${Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export function OrderDetailModal({
    selectedOrder,
    onClose,
    onCancelOrder,
    onStatusUpdated,
}) {
    // for cancelling an order
    const [cancelOpen, setCancelOpen] = useState(false);

    // for editing an order
    const [editOpen, setEditOpen] = useState(false);

    if (!selectedOrder) return null;

    // detecting the order's status
    const statusKey = selectedOrder.status?.toLowerCase() || 'pending';

    // order's item
    const items = Array.isArray(selectedOrder.items) ? selectedOrder.items : [];

    // defineing the payment's status
    const payStatusKey =
        selectedOrder.paymentStatus?.toLowerCase() ||
        (selectedOrder.isPaid ? 'paid' : 'pending');

    const calculatedSubtotal =
        selectedOrder.subtotal ??
        items.reduce(
            (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
            0
        );

    const shipping = Number(
        selectedOrder.shippingFee ?? selectedOrder.shippingPrice ?? 0
    );
    const tax = Number(selectedOrder.tax ?? selectedOrder.taxPrice ?? 0);
    const discount = Number(selectedOrder.discount || 0);
    const finalTotal = Number(
        selectedOrder.totalPrice ?? calculatedSubtotal + shipping + tax - discount
    );

    return (
        <Modal
            open={Boolean(selectedOrder)}
            onOpenChange={(isOpen) => {
                if (!isOpen) onClose?.();
            }}
        >
            {/* Override size, colors, or closeIcon on ModalContent anytime */}
            <ModalContent size="md" className="bg-card">
                <ModalHeader>
                    <span className="text-[12px] font-bold uppercase tracking-widest text-muted-foreground">
                        Order Detail
                    </span>
                    <ModalTitle className="font-mono">
                        #{selectedOrder._id?.slice(-8).toUpperCase()}
                    </ModalTitle>
                </ModalHeader>

                <ModalBody>
                    {/* Badges Row */}
                    {/* <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide',
                  orderStatusStyles[statusKey] || orderStatusStyles.pending
                )}
              >
                {selectedOrder.status}
              </span>

              <span
                className={cn(
                  'inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide',
                  paymentStatusStyles[payStatusKey] ||
                    paymentStatusStyles.pending
                )}
              >
                {payStatusKey}
              </span>
            </div>

            <span className="text-xs font-medium capitalize text-muted-foreground">
              {selectedOrder.paymentMethod?.replace('_', ' ') || 'Cash'}
            </span>
          </div> */}
                    <div className="space-y-2 rounded-xl p-3 border border-border bg-background -mt-[10px]">
                        {/* Order Status Row */}
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Order Status
                            </span>
                            <span
                                className={cn(
                                    'inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide',
                                    orderStatusStyles[statusKey] || orderStatusStyles.pending
                                )}
                            >
                                {selectedOrder.status}
                            </span>
                        </div>

                        {/* Payment Status Row */}
                        <div className="flex items-center justify-between border-t border-border pt-2.5">
                            <span className="text-sm font-medium text-muted-foreground">
                                Payment Status
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium capitalize text-muted-foreground">
                                    ({selectedOrder.paymentMethod?.replace('_', ' ') || 'Cash'})
                                </span>
                                <span
                                    className={cn(
                                        'inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide',
                                        paymentStatusStyles[payStatusKey] ||
                                        paymentStatusStyles.pending
                                    )}
                                >
                                    {payStatusKey}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Info Section */}
                    <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                            Info
                        </p>
                        <div className="rounded-xl border border-border bg-background">
                            <div className="flex justify-between border-b border-border p-3 text-sm">
                                <span className="text-muted-foreground">Placed</span>
                                <span className="font-semibold">
                                    {new Date(selectedOrder.createdAt).toLocaleDateString(
                                        'en-GB',
                                        {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                        }
                                    )}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-border p-3 text-sm">
                                <span className="text-muted-foreground">Customer</span>
                                <span className="font-semibold">
                                    {selectedOrder.shippingAddress?.fullName ||
                                        selectedOrder.user?.username ||
                                        selectedOrder.user?.name ||
                                        'Guest'}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-border p-3 text-sm">
                                <span className="text-muted-foreground">Phone / Email</span>
                                <span className="font-semibold">
                                    {selectedOrder.shippingAddress?.phone ||
                                        selectedOrder.user?.email ||
                                        'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between p-3 text-sm">
                                <span className="text-muted-foreground">Ship to</span>
                                <span className="max-w-[60%] text-right font-semibold">
                                    {selectedOrder.shippingAddress
                                        ? `${selectedOrder.shippingAddress.address}, ${selectedOrder.shippingAddress.city}, ${selectedOrder.shippingAddress.country}`
                                        : 'No Address'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Items Section */}
                    <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                            Items
                        </p>
                        <div className="space-y-2">
                            {items.map((item, idx) => {
                                const productObj =
                                    typeof item.product === 'object' && item.product !== null
                                        ? item.product
                                        : {};
                                const name = item.name || productObj.name || 'Product';
                                const image =
                                    item.image ||
                                    productObj.images?.[0]?.url ||
                                    productObj.images?.[0] ||
                                    productObj.image;
                                const itemPrice = Number(item.price ?? productObj.price ?? 0);
                                const quantity = Number(item.quantity || 1);

                                return (
                                    <div
                                        key={item._id || idx}
                                        className="flex items-center justify-between rounded-xl border border-border p-3 bg-background"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded border border-border bg-muted">
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={name}
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    <Package className="size-4 text-muted-foreground" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="line-clamp-1 text-sm font-semibold">
                                                    {name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    × {quantity} · {money(itemPrice)}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="ml-2 whitespace-nowrap text-sm font-bold">
                                            {money(itemPrice * quantity)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Totals Section */}
                    <div className="space-y-2 rounded-xl border border-border bg-background p-4">
                        <div className="flex justify-between text-sm text-muted-foreground">
                            <span>Subtotal</span>
                            <span className="font-semibold text-foreground">
                                {money(calculatedSubtotal)}
                            </span>
                        </div>
                        {shipping > 0 && (
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Shipping</span>
                                <span className="font-semibold text-foreground">
                                    {money(shipping)}
                                </span>
                            </div>
                        )}
                        {tax > 0 && (
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Tax</span>
                                <span className="font-semibold text-foreground">
                                    {money(tax)}
                                </span>
                            </div>
                        )}
                        {discount > 0 && (
                            <div className="flex justify-between text-sm text-emerald-600">
                                <span>Discount</span>
                                <span className="font-semibold">-{money(discount)}</span>
                            </div>
                        )}
                        <div className="mt-2 flex justify-between border-t border-border pt-2">
                            <span className="font-bold">Total</span>
                            <span className="font-bold">{money(finalTotal)}</span>
                        </div>
                    </div>
                </ModalBody>

                <ModalFooter className="justify-between">
                    {/* Left side: destructive cancel modal */}
                    {statusKey !== 'cancelled' ? (
                        <Modal open={cancelOpen} onOpenChange={setCancelOpen}>
                            <ModalTrigger asChild>
                                <Button variant="destructive" size="sm" className="gap-1.5">
                                    <Trash2 className="size-4" />
                                    Cancel Order
                                </Button>
                            </ModalTrigger>

                            <ModalContent
                                size="sm"
                                className="border-rose-200 bg-rose-50/95 text-rose-950 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-50"
                                closeIcon={<AlertTriangle className="size-4 text-rose-600" />}
                            >
                                <ModalHeader className="border-rose-200/70 dark:border-rose-900">
                                    <ModalTitle className="text-rose-700 dark:text-rose-300">
                                        Cancel Order #{selectedOrder._id?.slice(-8).toUpperCase()}?
                                    </ModalTitle>
                                    <ModalDescription className="text-rose-600/80 dark:text-rose-300/80">
                                        This action cannot be undone.
                                    </ModalDescription>
                                </ModalHeader>

                                <ModalBody className="py-4 text-sm">
                                    Are you sure you want to cancel this order for{' '}
                                    <span className="font-semibold">
                                        {selectedOrder.shippingAddress?.fullName || 'this customer'}
                                    </span>
                                    ?
                                </ModalBody>

                                <ModalFooter className="border-rose-200/70 bg-transparent dark:border-rose-900">
                                    <ModalClose asChild>
                                        <Button variant="outline" size="sm">
                                            Keep Order
                                        </Button>
                                    </ModalClose>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => {
                                            onCancelOrder?.(selectedOrder._id);
                                            setCancelOpen(false);
                                            onClose?.();
                                        }}
                                    >
                                        Confirm Cancel
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setEditOpen(true)}
                                    >
                                        Edit Status
                                    </Button>
                                </ModalFooter>
                            </ModalContent>
                        </Modal>
                    ) : (
                        <span />
                    )}
                    {/* Right side: edit status modal + close btn */}
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => setEditOpen(true)}
                        >
                            <Pencil className="size-3.5" />
                            Edit Status
                        </Button>

                        <OrderEditModal
                            order={editOpen ? selectedOrder : null}
                            onClose={() => setEditOpen(false)}
                            onSuccess={(updatedOrder) => {
                                onStatusUpdated?.(updatedOrder);
                                toast.success(
                                    `Order #${updatedOrder._id
                                        .slice(-8)
                                        .toUpperCase()} marked as ${updatedOrder.status}`
                                );
                                setEditOpen(false);
                            }}
                        />

                        <ModalClose asChild>
                            <Button variant="outline" size="sm">
                                Close
                            </Button>
                        </ModalClose>
                    </div>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
