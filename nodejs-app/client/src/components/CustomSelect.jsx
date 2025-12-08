import { useState } from 'react'
import { Box, HStack, Text } from '@chakra-ui/react'
import { FiCheck } from 'react-icons/fi'

export function CustomSelect({ options, value, onChange, placeholder }) {
  const [isOpen, setIsOpen] = useState(false)
  const selected = options.find((o) => o.value === value)

  return (
    <Box position="relative">
      <Box
        onClick={() => setIsOpen(!isOpen)}
        bg="rgba(255,255,255,0.05)"
        border="1px solid"
        borderColor="rgba(255,255,255,0.1)"
        borderRadius="12px"
        px={4}
        py={3}
        cursor="pointer"
        _hover={{ borderColor: 'rgba(139,92,246,0.5)' }}
        transition="all 0.2s"
      >
        <Text color={selected ? 'white' : 'gray.500'}>
          {selected ? selected.label : placeholder}
        </Text>
      </Box>
      {isOpen && (
        <Box
          position="absolute"
          top="100%"
          left={0}
          right={0}
          mt={2}
          bg="rgba(20,20,30,0.98)"
          border="1px solid"
          borderColor="rgba(255,255,255,0.1)"
          borderRadius="12px"
          overflow="hidden"
          zIndex={1000}
          boxShadow="0 20px 40px rgba(0,0,0,0.5)"
        >
          {options.map((option) => (
            <Box
              key={option.value}
              px={4}
              py={3}
              cursor="pointer"
              bg={value === option.value ? 'rgba(139,92,246,0.2)' : 'transparent'}
              _hover={{ bg: 'rgba(139,92,246,0.1)' }}
              onClick={() => {
                onChange(option.value)
                setIsOpen(false)
              }}
            >
              <HStack justify="space-between">
                <Text color="white">{option.label}</Text>
                {value === option.value && <FiCheck color="#8B5CF6" />}
              </HStack>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
