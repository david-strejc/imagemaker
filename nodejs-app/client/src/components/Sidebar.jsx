import {
  Box,
  DrawerRoot,
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseTrigger,
  DrawerContent,
  HStack,
  Text,
  VStack,
} from '@chakra-ui/react'
import { FiGrid, FiImage, FiSettings, FiZap } from 'react-icons/fi'

const menuItems = [
  { id: 'generate', label: 'Generate', icon: FiZap },
  { id: 'gallery', label: 'Gallery', icon: FiGrid },
  { id: 'settings', label: 'Settings', icon: FiSettings },
]

function SidebarContent({ activeTab, setActiveTab }) {
  return (
    <>
      <HStack gap={3} mb={10} px={2}>
        <Box
          p={2}
          borderRadius="12px"
          bg="linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)"
          boxShadow="0 4px 15px rgba(139,92,246,0.4)"
        >
          <FiImage size={24} color="white" />
        </Box>
        <Box>
          <Text fontSize="xl" fontWeight="bold" color="white" letterSpacing="-0.5px">
            ImageMaker
          </Text>
          <Text fontSize="xs" color="gray.500">AI Image Studio</Text>
        </Box>
      </HStack>

      <VStack align="stretch" gap={2}>
        {menuItems.map((item) => {
          const isActive = activeTab === item.id
          return (
            <Box
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              cursor="pointer"
              px={4}
              py={3}
              borderRadius="12px"
              bg={isActive ? 'linear-gradient(135deg, rgba(139,92,246,0.2) 0%, rgba(99,102,241,0.1) 100%)' : 'transparent'}
              border="1px solid"
              borderColor={isActive ? 'rgba(139,92,246,0.3)' : 'transparent'}
              _hover={{ bg: isActive ? undefined : 'rgba(255,255,255,0.03)' }}
              transition="all 0.2s"
            >
              <HStack gap={3}>
                <Box color={isActive ? '#A78BFA' : 'gray.500'}>
                  <item.icon size={20} />
                </Box>
                <Text color={isActive ? 'white' : 'gray.400'} fontWeight={isActive ? '600' : '400'}>
                  {item.label}
                </Text>
              </HStack>
            </Box>
          )
        })}
      </VStack>
    </>
  )
}

function PoweredBy() {
  return (
    <Box
      p={4}
      borderRadius="16px"
      bg="linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(99,102,241,0.05) 100%)"
      border="1px solid"
      borderColor="rgba(139,92,246,0.2)"
    >
      <Text fontSize="xs" color="gray.400" mb={1}>Powered by</Text>
      <Text fontSize="sm" color="white" fontWeight="500">Replicate & Google AI</Text>
    </Box>
  )
}

export function Sidebar({ activeTab, setActiveTab, isOpen, onClose, isMobile }) {
  // Mobile drawer
  if (isMobile) {
    return (
      <DrawerRoot open={isOpen} placement="start" onOpenChange={(e) => !e.open && onClose()}>
        <DrawerBackdrop bg="rgba(0,0,0,0.6)" />
        <DrawerContent
          bg="linear-gradient(180deg, rgba(15,15,25,1) 0%, rgba(10,10,18,1) 100%)"
          maxW="280px"
        >
          <DrawerCloseTrigger color="gray.400" position="absolute" top={4} right={4} />
          <DrawerBody p={6} display="flex" flexDirection="column">
            <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} />
            <Box mt="auto" pt={6}>
              <PoweredBy />
            </Box>
          </DrawerBody>
        </DrawerContent>
      </DrawerRoot>
    )
  }

  // Desktop sidebar
  return (
    <Box
      w="280px"
      minH="100vh"
      bg="linear-gradient(180deg, rgba(15,15,25,1) 0%, rgba(10,10,18,1) 100%)"
      borderRight="1px solid"
      borderColor="rgba(255,255,255,0.06)"
      p={6}
      position="relative"
      display={{ base: 'none', md: 'block' }}
    >
      <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} />
      <Box position="absolute" bottom={6} left={6} right={6}>
        <PoweredBy />
      </Box>
    </Box>
  )
}
