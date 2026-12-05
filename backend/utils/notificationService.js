const Notification = require('../models/Notification');
const Wishlist = require('../models/Wishlist');

/**
 * Create an in-app notification idempotently when eventKey is supplied.
 * Never throws out to fail primary order/exchange/book flows.
 */
async function createNotification({
  recipient,
  type,
  title,
  message,
  link = '',
  relatedModel = '',
  relatedId = null,
  eventKey
}) {
  if (!recipient || !type || !title || !message) {
    return null;
  }

  try {
    if (eventKey && typeof eventKey === 'string' && eventKey.trim()) {
      const cleanKey = eventKey.trim();
      const doc = await Notification.findOneAndUpdate(
        { recipient, eventKey: cleanKey },
        {
          $setOnInsert: {
            recipient,
            type,
            title: title.trim(),
            message: message.trim(),
            link,
            relatedModel,
            relatedId,
            eventKey: cleanKey,
            isRead: false,
            readAt: null
          }
        },
        { upsert: true, returnDocument: 'after' }
      );
      return doc;
    }

    return await Notification.create({
      recipient,
      type,
      title: title.trim(),
      message: message.trim(),
      link,
      relatedModel,
      relatedId,
      isRead: false
    });
  } catch (error) {
    // Duplicate eventKey race or non-critical notification issue should not break caller
    if (error && error.code === 11000) {
      return null;
    }
    console.error('[NotificationService Error]', error.message);
    return null;
  }
}

/**
 * Notify all users who have a book saved in their wishlist when its price changes.
 */
async function notifyWishlistPriceChange({ book, previousPrice, newPrice, sellerId }) {
  if (!book || !book._id || previousPrice === newPrice) {
    return;
  }

  try {
    const wishlists = await Wishlist.find({ books: book._id }).select('user').lean();
    if (!wishlists || wishlists.length === 0) return;

    const changeDirection = newPrice < previousPrice ? 'dropped' : 'updated';
    const eventBatch = `${book._id}:${previousPrice}->${newPrice}:${Date.now()}`;
    const sellerStr = sellerId ? sellerId.toString() : '';

    const uniqueUserIds = [
      ...new Set(
        wishlists
          .map((w) => (w.user ? w.user.toString() : null))
          .filter((uid) => uid && uid !== sellerStr)
      )
    ];

    await Promise.all(
      uniqueUserIds.map((userId) =>
        createNotification({
          recipient: userId,
          type: 'wishlist_price_updated',
          title:
            newPrice < previousPrice
              ? 'Wishlist Book Price Drop!'
              : 'Wishlist Book Price Updated',
          message: `"${book.title}" price ${changeDirection} from ₹${previousPrice} to ₹${newPrice}.`,
          link: `/books/${book._id}`,
          relatedModel: 'Book',
          relatedId: book._id,
          eventKey: `wishlist-price:${userId}:${eventBatch}`
        })
      )
    );
  } catch (error) {
    console.error('[Wishlist Notification Error]', error.message);
  }
}

module.exports = {
  createNotification,
  notifyWishlistPriceChange
};
