import React from "react";
import { motion } from "framer-motion";

const PaymentSection = ({
  selectedMethod,
  onMethodChange,
  cardDetails,
  setCardDetails,
  upiId,
  setUpiId,
  showWarning
}) => {
  const paymentMethods = [
    { id: "upi", name: "UPI" },
    { id: "cod", name: "Cash on Delivery" },
    { id: "card", name: "Debit/Credit Card" },
  ];

  return (
    <div className="w-full max-w-md mx-auto mt-10">
      <h2 className="text-xl font-semibold mb-4 text-center">Choose Payment Method</h2>

      {/* ✅ Payment buttons type="button" so they don't submit the form */}
      <div className="flex justify-center gap-4">
        {paymentMethods.map((method) => (
          <button
            type="button"   // ✅ Yeh line add ki gayi
            key={method.id}
            onClick={() => onMethodChange(method.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition duration-200 ${
              selectedMethod === method.id
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-black"
            }`}
          >
            {method.name}
          </button>
        ))}
      </div>

      <motion.div
        key={selectedMethod}
        initial={{ rotateY: 90, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        exit={{ rotateY: -90, opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6 p-4 rounded-xl shadow-lg bg-white min-h-[150px]"
      >
        {selectedMethod === "upi" && (
          <div>
            <p className="text-sm font-medium">Enter UPI ID:</p>
            <input
              type="text"
              placeholder="example@upi"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="mt-2 w-full p-2 border rounded-md"
            />
          </div>
        )}

        {selectedMethod === "cod" && (
          <div>
            <p className="text-sm font-medium">Cash on Delivery selected.</p>
            <p className="text-gray-600 mt-2">Please keep cash ready at the time of delivery.</p>
          </div>
        )}

        {selectedMethod === "card" && (
          <div>
            <p className="text-sm font-medium">Enter Card Details:</p>
            <input
              type="text"
              placeholder="Card Number"
              value={cardDetails.cardNumber}
              onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
              className="mt-2 w-full p-2 border rounded-md"
            />
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder="MM/YY"
                value={cardDetails.expiry}
                onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                className="w-1/2 p-2 border rounded-md"
              />
              <input
                type="text"
                placeholder="CVV"
                value={cardDetails.cvv}
                onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                className="w-1/2 p-2 border rounded-md"
              />
            </div>
          </div>
        )}
      </motion.div>

      {showWarning && (selectedMethod === "upi" || selectedMethod === "card") && (
        <p className="text-red-500 mt-2 text-center">
          ❌ Please fill in your payment details properly
        </p>
      )}
    </div>
  );
};

export default PaymentSection;
