'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2, RefreshCw } from 'lucide-react';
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
} from '../ui/modal';
import { cn } from '../../../utils/helper';
import { useOrders } from '../../hooks/use-orders';

const ORDER_STATUSES = [
    {
        value: 'pending',
        label: 'Pending',
        description: 'Order received and awaiting confirmation',
        badgeClass:
            'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
    },
    {
        value: 'confirmed',
        label: 'Confirmed',
        description: 'Order verified and queued for preparation',
        badgeClass:
            'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400',
    },
    {
        value: 'processing',
        label: 'Processing',
        description: 'Items are being packed and prepared',
        badgeClass:
            'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400',
    },
    {
        value: 'shipped',
        label: 'Shipped',
        description: 'Dispatched with courier for delivery',
        badgeClass:
            'bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400',
    },
    {
        value: 'delivered',
        label: 'Delivered',
        description: 'Successfully delivered to the customer',
        badgeClass:
            'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
    },
    {
        value: 'cancelled',
        label: 'Cancelled',
        description: 'Order cancelled and stopped from fulfillment',
        badgeClass:
            'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400',
    },
];

export function OrderEditModal({ order, onClose, onSuccess }) {
    const updateOrderStatus = useOrders((state) => state.updateOrderStatus);
    const [status, setStatus] = useState(order?.status || 'pending');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (order) {
            setStatus(order.status || 'pending');
            setError('');
        }
    }, [order]);

    if (!order) return null;

    const isUnchanged = status === order.status;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isUnchanged || isSubmitting) return;

        setIsSubmitting(true);
        setError('');

        try {
            const updated = await updateOrderStatus(order._id, status);
            onSuccess?.(updated);
            onClose?.();
        } catch (err) {
            setError(err.message || 'Something went wrong while updating status.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            open={Boolean(order)}
            onOpenChange={(isOpen) => {
                if (!isOpen && !isSubmitting) onClose?.();
            }}
        >
            <ModalContent size="sm" className="bg-card">
                <ModalHeader>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Update Status
                    </span>
                    <ModalTitle className="flex items-center gap-2 font-mono">
                        <span>#{order._id?.slice(-8).toUpperCase()}</span>
                    </ModalTitle>
                    <ModalDescription>
                        Select a new fulfillment status for{' '}
                        <span className="font-medium text-foreground">
                            {order.shippingAddress?.fullName || 'this order'}
                        </span>
                        .
                    </ModalDescription>
                </ModalHeader>

                <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
                    <ModalBody className="space-y-2.5 py-4">
                        {ORDER_STATUSES.map((item) => {
                            const isSelected = status === item.value;
                            const isCurrent = order.status === item.value;

                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setStatus(item.value)}
                                    className={cn(
                                        'flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all',
                                        isSelected
                                            ? 'border-foreground/40 bg-accent/70 shadow-xs'
                                            : 'border-border bg-background hover:bg-accent/40'
                                    )}
                                >
                                    <div className="space-y-0.5 pr-3">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide',
                                                    item.badgeClass
                                                )}
                                            >
                                                {item.label}
                                            </span>
                                            {isCurrent && (
                                                <span className="text-[11px] font-medium text-muted-foreground">
                                                    (Current)
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div
                                        className={cn(
                                            'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                                            isSelected
                                                ? 'border-foreground bg-foreground text-background'
                                                : 'border-border'
                                        )}
                                    >
                                        {isSelected && <Check className="size-3 stroke-[3]" />}
                                    </div>
                                </button>
                            );
                        })}

                        {error && (
                            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400">
                                {error}
                            </p>
                        )}
                    </ModalBody>

                    <ModalFooter>
                        <ModalClose asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                        </ModalClose>

                        <Button
                            type="submit"
                            size="sm"
                            disabled={isUnchanged || isSubmitting}
                            className="gap-1.5"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="size-3.5" />
                                    Save Status
                                </>
                            )}
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    );
}
