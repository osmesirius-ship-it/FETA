import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const Logo = ({ size = 120, color = '#4ECDC4', showText = true }) => {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Clipper Blade (Left) */}
        <Path
          d="M50 90C50 90 30 100 30 130C30 160 60 170 60 170C60 170 50 150 70 130C90 110 80 80 50 90Z"
          fill="#333"
        />
        {/* Clipper Blade (Right) */}
        <Path
          d="M150 90C150 90 170 100 170 130C170 160 140 170 140 170C140 170 150 150 130 130C110 110 120 80 150 90Z"
          fill="#333"
        />
        {/* Clipper Handle (Left) */}
        <Path
          d="M60 90L40 60C40 60 30 70 20 85L40 110C40 110 50 100 60 90Z"
          fill={color}
        />
        {/* Clipper Handle (Right) */}
        <Path
          d="M140 90L160 60C160 60 170 70 180 85L160 110C160 110 150 100 140 90Z"
          fill={color}
        />
      </Svg>
      
      {showText && (
        <Text style={[styles.text, { fontSize: size * 0.5, color }]}>
          FETA
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  text: {
    position: 'absolute',
    fontFamily: 'DancingScript-Bold',
    fontWeight: 'bold',
    zIndex: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default Logo;
