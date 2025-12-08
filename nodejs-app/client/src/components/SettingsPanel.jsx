import { Box, HStack, Text, VStack } from '@chakra-ui/react'

export function SettingsPanel() {
  return (
    <Box p={10} maxW="700px">
      <Box mb={8}>
        <Text fontSize="4xl" fontWeight="bold" bgGradient="linear(to-r, white, gray.400)" bgClip="text" letterSpacing="-1px">
          Settings
        </Text>
        <Text color="gray.500" mt={2}>
          Configure your image generation preferences
        </Text>
      </Box>

      <VStack gap={6} align="stretch">
        <Box
          bg="linear-gradient(135deg, rgba(25,25,35,0.8) 0%, rgba(15,15,25,0.9) 100%)"
          p={6}
          borderRadius="20px"
          border="1px solid"
          borderColor="rgba(255,255,255,0.08)"
        >
          <Text fontSize="lg" fontWeight="600" color="white" mb={5}>
            Available Models
          </Text>
          <VStack align="stretch" gap={4}>
            <HStack
              justify="space-between"
              p={4}
              bg="rgba(255,255,255,0.03)"
              borderRadius="12px"
              border="1px solid"
              borderColor="rgba(255,255,255,0.05)"
            >
              <Box>
                <Text fontWeight="500" color="white">
                  Gemini 3 Pro Image
                </Text>
                <Text fontSize="sm" color="gray.500">
                  via Google AI (Default)
                </Text>
              </Box>
              <Box
                px={3}
                py={1}
                borderRadius="full"
                bg="rgba(34,197,94,0.1)"
                border="1px solid"
                borderColor="rgba(34,197,94,0.2)"
              >
                <Text fontSize="xs" color="#22C55E" fontWeight="500">
                  Active
                </Text>
              </Box>
            </HStack>
            <HStack
              justify="space-between"
              p={4}
              bg="rgba(255,255,255,0.03)"
              borderRadius="12px"
              border="1px solid"
              borderColor="rgba(255,255,255,0.05)"
            >
              <Box>
                <Text fontWeight="500" color="white">
                  Flux 1.1 Pro Ultra
                </Text>
                <Text fontSize="sm" color="gray.500">
                  via Replicate
                </Text>
              </Box>
              <Box
                px={3}
                py={1}
                borderRadius="full"
                bg="rgba(34,197,94,0.1)"
                border="1px solid"
                borderColor="rgba(34,197,94,0.2)"
              >
                <Text fontSize="xs" color="#22C55E" fontWeight="500">
                  Active
                </Text>
              </Box>
            </HStack>
          </VStack>
        </Box>

        <Box
          bg="linear-gradient(135deg, rgba(25,25,35,0.8) 0%, rgba(15,15,25,0.9) 100%)"
          p={6}
          borderRadius="20px"
          border="1px solid"
          borderColor="rgba(255,255,255,0.08)"
        >
          <Text fontSize="lg" fontWeight="600" color="white" mb={3}>
            Image Compression
          </Text>
          <Text color="gray.400" lineHeight="1.7">
            All generated images automatically create a compressed version (80% JPEG quality).
            Download "Original" for full quality or "Compressed" for smaller file size.
          </Text>
        </Box>
      </VStack>
    </Box>
  )
}
