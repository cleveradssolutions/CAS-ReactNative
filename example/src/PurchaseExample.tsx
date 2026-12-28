import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, ScrollView } from 'react-native';
import AppButton from './components/AppButton';
import CASMobileAds, { type PurchaseInfo } from 'react-native-cas';

// Test values only: real validation data comes from the IAP library used by the app,
// for example react-native-iap or expo-iap. Server validation of these values fails,
// but the purchase still reaches the native SDK and is visible in the CAS debug logs.
const BASE_PURCHASE: PurchaseInfo = {
  productId: 'com.cas.example.coins',
  price: 0.99,
  currency: 'USD',
  quantity: 1,
};

const SUBSCRIPTION_PURCHASE: PurchaseInfo = {
  ...BASE_PURCHASE,
  productId: 'com.cas.example.premium',
  price: 4.99,
  isSubscription: true,
};

const XSOLLA_PURCHASE: PurchaseInfo = {
  ...BASE_PURCHASE,
  xsollaOrderId: 'test-order-id',
  xsollaUserId: 'test-user-id',
};

const PLATFORM_CASES: { title: string; purchase: PurchaseInfo }[] =
  Platform.OS === 'android'
    ? [
        {
          title: 'Google Play purchase',
          purchase: {
            ...BASE_PURCHASE,
            googlePurchaseData: '{"orderId":"GPA.0000-0000-0000-00000"}',
            googleDataSignature: 'test-signature',
          },
        },
        {
          title: 'Google Play subscription',
          purchase: {
            ...SUBSCRIPTION_PURCHASE,
            googlePurchaseData: '{"orderId":"GPA.0000-0000-0000-00001"}',
            googleDataSignature: 'test-signature',
            googlePurchaseToken: 'test-purchase-token',
            googlePurchaseTime: Date.now(),
          },
        },
        {
          title: 'Amazon purchase',
          purchase: {
            ...BASE_PURCHASE,
            amazonReceiptId: 'test-receipt-id',
            amazonUserId: 'test-user-id',
          },
        },
      ]
    : [
        {
          title: 'App Store purchase (StoreKit 2)',
          purchase: {
            ...BASE_PURCHASE,
            appleTransactionId: '2000000000000000',
            appleJwsRepresentation: 'test.jws.representation',
          },
        },
        {
          title: 'App Store subscription',
          purchase: SUBSCRIPTION_PURCHASE,
        },
        {
          title: 'App Store without transaction ID',
          purchase: {
            ...BASE_PURCHASE,
            appleJwsRepresentation: 'test.jws.representation',
          },
        },
      ];

export default function PurchaseExample() {
  const [result, setResult] = useState('');

  const report = (title: string, purchase: PurchaseInfo) => () => {
    try {
      CASMobileAds.reportPurchase(purchase);
      console.log('Purchase reported:', title, purchase);
      setResult(`Reported: ${title}`);
    } catch (e) {
      console.log('Purchase report failed:', title, e);
      setResult(`Error: ${(e as Error).message}`);
    }
  };

  return (
    <View style={S.screen}>
      <View style={S.card}>
        <ScrollView contentContainerStyle={S.row} showsVerticalScrollIndicator={false}>
          <AppButton
            title="Purchase without validation"
            onPress={report('No validation', BASE_PURCHASE)}
          />

          {PLATFORM_CASES.map(({ title, purchase }) => (
            <AppButton key={title} title={title} onPress={report(title, purchase)} />
          ))}

          <AppButton title="Xsolla purchase" onPress={report('Xsolla', XSOLLA_PURCHASE)} />

          <AppButton
            title="Invalid currency (expect error)"
            onPress={report('Invalid currency', { ...BASE_PURCHASE, currency: 'US' })}
          />
        </ScrollView>

        <Text style={S.result}>{result}</Text>
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    backgroundColor: '#0B0F14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    backgroundColor: '#121821',
    padding: 20,
    elevation: 6,
  },
  row: { flexDirection: 'column', gap: 12, justifyContent: 'center', marginBottom: 8 },
  result: {
    fontSize: 14,
    color: '#A5B3C5',
    textAlign: 'center',
    minHeight: 20,
  },
});
