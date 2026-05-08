type CartLikeItem = {
  quantity?: number;
  product?: {
    id?: string;
    _id?: string;
    slug?: string;
  } | null;
};

export function buildGuestOrderItems(items: CartLikeItem[]) {
  return items.map((item, index) => {
    const productId = item?.product?.id || item?.product?._id || item?.product?.slug;

    if (!productId) {
      throw new Error(`Cart item at position ${index + 1} is missing productId`);
    }

    return {
      productId,
      quantity: item.quantity,
    };
  });
}
