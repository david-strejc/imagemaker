import React, { useState, useEffect, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  Box,
  Flex,
  VStack,
  HStack,
  Text,
  Button,
  Textarea,
  Image,
  Grid,
  Spinner,
} from '@chakra-ui/react'
import {
  FiImage,
  FiGrid,
  FiSettings,
  FiZap,
  FiChevronLeft,
  FiChevronRight,
  FiTrash2,
  FiExternalLink,
  FiRefreshCw,
  FiStar,
  FiCheck,
  FiDownload,
  FiUpload,
  FiX,
} from 'react-icons/fi'
import axios from 'axios'

const API_URL = '/api'

// Custom Select Component
function CustomSelect({ options, value, onChange, placeholder }) {
  const [isOpen, setIsOpen] = useState(false)
  const selected = options.find(o => o.value === value)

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

const aspectRatioOptions = [
  { label: 'Square (1:1)', value: '1:1' },
  { label: 'Portrait (2:3)', value: '2:3' },
  { label: 'Landscape (3:2)', value: '3:2' },
  { label: 'Portrait (3:4)', value: '3:4' },
  { label: 'Standard (4:3)', value: '4:3' },
  { label: 'Portrait (4:5)', value: '4:5' },
  { label: 'Landscape (5:4)', value: '5:4' },
  { label: 'Vertical (9:16)', value: '9:16' },
  { label: 'Widescreen (16:9)', value: '16:9' },
  { label: 'Ultra Wide (21:9)', value: '21:9' },
]

const modelOptions = [
  { label: 'Gemini 3 Pro Image', value: 'gemini' },
  { label: 'Flux 1.1 Pro Ultra', value: 'replicate' },
]

const promptStyleOptions = [
  { label: 'None (Custom)', value: 'none' },
  { label: 'Photorealistic', value: 'photorealistic' },
  { label: 'Infographic', value: 'infographic' },
  { label: 'Web Design UI', value: 'webdesign' },
  { label: 'Logo / Icon', value: 'logo' },
  { label: 'Product Shot', value: 'product' },
  { label: 'Portrait', value: 'portrait' },
  { label: 'Landscape', value: 'landscape' },
  { label: 'Illustration', value: 'illustration' },
  { label: 'Digital Art', value: 'digital_art' },
  { label: 'Anime / Manga', value: 'anime' },
  { label: 'Oil Painting', value: 'oil_painting' },
  { label: 'Watercolor', value: 'watercolor' },
  { label: 'Sketch / Drawing', value: 'sketch' },
  { label: '3D Render', value: '3d_render' },
  { label: 'Cinematic', value: 'cinematic' },
  { label: 'Architecture', value: 'architecture' },
  { label: 'Fashion', value: 'fashion' },
  { label: 'Food Photography', value: 'food' },
  { label: 'Abstract', value: 'abstract' },
]

function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'generate', label: 'Generate', icon: FiZap },
    { id: 'gallery', label: 'Gallery', icon: FiGrid },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ]

  return (
    <Box
      w="280px"
      minH="100vh"
      bg="linear-gradient(180deg, rgba(15,15,25,1) 0%, rgba(10,10,18,1) 100%)"
      borderRight="1px solid"
      borderColor="rgba(255,255,255,0.06)"
      p={6}
      position="relative"
    >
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

      <Box position="absolute" bottom={6} left={6} right={6}>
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
      </Box>
    </Box>
  )
}

// Download helper function
function downloadImage(url, filename) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Image Card Component with download buttons
function ImageCard({ image, onDelete }) {
  const [showPopup, setShowPopup] = useState(false)
  const imageRef = useRef(null)

  return (
    <Box
      bg="linear-gradient(135deg, rgba(25,25,35,0.6) 0%, rgba(15,15,25,0.8) 100%)"
      borderRadius="20px"
      overflow="visible"
      border="1px solid"
      borderColor="rgba(255,255,255,0.06)"
      transition="all 0.3s"
      _hover={{
        transform: 'translateY(-8px)',
        boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
        borderColor: 'rgba(139,92,246,0.3)'
      }}
      position="relative"
      role="group"
    >
      {/* Hover popup - rendered via portal to document.body */}
      {showPopup && createPortal(
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 999999,
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 40px 80px rgba(0,0,0,0.9), 0 0 0 1px rgba(139,92,246,0.3)',
            border: '2px solid rgba(139,92,246,0.4)',
            background: '#0A0A12',
            padding: '12px',
            pointerEvents: 'none',
            animation: 'popupFadeIn 0.15s ease-out',
          }}
        >
          <style>{`
            @keyframes popupFadeIn {
              0% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
              100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            }
          `}</style>
          <img
            src={image.url}
            alt={image.prompt}
            style={{
              maxHeight: '55vh',
              maxWidth: '55vw',
              objectFit: 'contain',
              borderRadius: '12px',
              display: 'block',
            }}
          />
          <p
            style={{
              color: '#9CA3AF',
              fontSize: '12px',
              marginTop: '8px',
              paddingLeft: '8px',
              paddingRight: '8px',
              maxWidth: '55vw',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {image.prompt}
          </p>
        </div>,
        document.body
      )}
      <Box
        position="relative"
        paddingTop="100%"
        overflow="hidden"
        borderRadius="20px 20px 0 0"
        ref={imageRef}
        onMouseEnter={() => setShowPopup(true)}
        onMouseLeave={() => setShowPopup(false)}
      >
        <Image
          src={image.compressedUrl || image.url}
          alt={image.prompt}
          position="absolute"
          top={0}
          left={0}
          w="100%"
          h="100%"
          objectFit="cover"
          transition="transform 0.3s"
          cursor="zoom-in"
          _groupHover={{ transform: 'scale(1.05)' }}
        />
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 30%, transparent 60%, rgba(0,0,0,0.8) 100%)"
          opacity={0}
          _groupHover={{ opacity: 1 }}
          transition="opacity 0.3s"
        />
        {/* Top action buttons */}
        <HStack
          position="absolute"
          top={3}
          right={3}
          opacity={0}
          _groupHover={{ opacity: 1 }}
          transition="opacity 0.3s"
          gap={2}
        >
          <Button
            size="sm"
            bg="rgba(255,255,255,0.9)"
            color="gray.800"
            borderRadius="10px"
            onClick={() => window.open(image.url, '_blank')}
            _hover={{ bg: 'white' }}
            title="View Original"
          >
            <FiExternalLink />
          </Button>
          <Button
            size="sm"
            bg="rgba(239,68,68,0.9)"
            color="white"
            borderRadius="10px"
            onClick={() => onDelete(image.filename)}
            _hover={{ bg: '#EF4444' }}
            title="Delete"
          >
            <FiTrash2 />
          </Button>
        </HStack>
        {/* Bottom download buttons */}
        <HStack
          position="absolute"
          bottom={3}
          left={3}
          right={3}
          opacity={0}
          _groupHover={{ opacity: 1 }}
          transition="opacity 0.3s"
          gap={2}
          justify="center"
        >
          <Button
            size="sm"
            bg="linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)"
            color="white"
            borderRadius="10px"
            onClick={() => downloadImage(image.url, `original_${image.filename}`)}
            _hover={{ transform: 'scale(1.05)' }}
            leftIcon={<FiDownload size={14} />}
          >
            Original
          </Button>
          {image.compressedUrl && (
            <Button
              size="sm"
              bg="rgba(34,197,94,0.9)"
              color="white"
              borderRadius="10px"
              onClick={() => downloadImage(image.compressedUrl, `compressed_${image.filename}`)}
              _hover={{ bg: '#22C55E', transform: 'scale(1.05)' }}
              leftIcon={<FiDownload size={14} />}
            >
              Compressed
            </Button>
          )}
        </HStack>
      </Box>
      <Box p={4}>
        {/* Always visible download icons */}
        <HStack justify="center" gap={4} mb={3}>
          <Box
            as="button"
            p={2}
            borderRadius="8px"
            color="gray.500"
            _hover={{ color: 'gray.300', bg: 'rgba(255,255,255,0.05)' }}
            transition="all 0.2s"
            onClick={() => downloadImage(image.url, `original_${image.filename}`)}
            title="Download Full Size"
          >
            <FiImage size={20} />
          </Box>
          {image.compressedUrl && (
            <Box
              as="button"
              p={2}
              borderRadius="8px"
              color="gray.500"
              _hover={{ color: 'gray.300', bg: 'rgba(255,255,255,0.05)' }}
              transition="all 0.2s"
              onClick={() => downloadImage(image.compressedUrl, `compressed_${image.filename}`)}
              title="Download Compressed"
            >
              <FiDownload size={20} />
            </Box>
          )}
        </HStack>
        <Text fontSize="sm" color="gray.400" noOfLines={2} lineHeight="1.5">
          {image.prompt}
        </Text>
      </Box>
    </Box>
  )
}

// Mini Gallery for Generate page
function MiniGallery({ images, onDelete, onRefresh, isLoading, pagination, onPageChange }) {
  if (isLoading) {
    return (
      <Flex justify="center" py={10}>
        <Spinner size="lg" color="#8B5CF6" />
      </Flex>
    )
  }

  if (images.length === 0) {
    return (
      <Flex justify="center" align="center" py={10} direction="column" gap={3}>
        <Box p={4} borderRadius="full" bg="rgba(139,92,246,0.1)">
          <FiImage size={32} color="#8B5CF6" />
        </Box>
        <Text color="gray.500">No images yet. Start generating!</Text>
      </Flex>
    )
  }

  return (
    <Box>
      <HStack justify="space-between" mb={4}>
        <Text fontSize="lg" fontWeight="600" color="white">
          Recent Images <Text as="span" color="gray.500" fontWeight="400">({pagination.total})</Text>
        </Text>
        <Button
          size="sm"
          variant="ghost"
          color="gray.400"
          onClick={onRefresh}
          _hover={{ color: 'white', bg: 'rgba(255,255,255,0.05)' }}
          leftIcon={<FiRefreshCw size={14} />}
        >
          Refresh
        </Button>
      </HStack>
      <Grid templateColumns="repeat(auto-fill, minmax(180px, 1fr))" gap={4}>
        {images.slice(0, 10).map((image) => (
          <ImageCard key={image.filename} image={image} onDelete={onDelete} />
        ))}
      </Grid>

      {pagination.totalPages > 1 && (
        <HStack justify="center" mt={6} gap={2}>
          <Button
            size="sm"
            onClick={() => onPageChange(pagination.page - 1)}
            disabled={!pagination.hasPrev}
            variant="ghost"
            color="gray.400"
            _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
            _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
            borderRadius="8px"
          >
            <FiChevronLeft />
          </Button>
          <Text color="gray.400" fontSize="sm">
            {pagination.page} / {pagination.totalPages}
          </Text>
          <Button
            size="sm"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={!pagination.hasNext}
            variant="ghost"
            color="gray.400"
            _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
            _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
            borderRadius="8px"
          >
            <FiChevronRight />
          </Button>
        </HStack>
      )}
    </Box>
  )
}

function GeneratePanel({ onGenerate, isGenerating, images, onDeleteImage, onRefresh, isLoadingGallery, pagination, onPageChange }) {
  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [selectedModel, setSelectedModel] = useState('gemini')
  const [promptStyle, setPromptStyle] = useState('none')
  const [mode, setMode] = useState('prompt') // 'prompt' or 'image'
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [referenceImage, setReferenceImage] = useState(null)
  const [referenceImagePreview, setReferenceImagePreview] = useState(null)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setReferenceImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setReferenceImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const clearReferenceImage = () => {
    setReferenceImage(null)
    setReferenceImagePreview(null)
  }

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return
    setIsEnhancing(true)
    try {
      const response = await axios.post(`${API_URL}/enhance-prompt`, {
        prompt,
        style: promptStyle
      })
      setPrompt(response.data.enhancedPrompt)
      // Auto-switch to image mode after successful prompt generation
      setMode('image')
    } catch (error) {
      console.error('Error enhancing prompt:', error)
    } finally {
      setIsEnhancing(false)
    }
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    if (selectedModel === 'gemini' && referenceImage) {
      // Convert image to base64 for Gemini
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1]
        onGenerate(prompt, aspectRatio, selectedModel, base64)
      }
      reader.readAsDataURL(referenceImage)
    } else {
      onGenerate(prompt, aspectRatio, selectedModel, null)
    }
  }

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleGenerate()
    }
  }

  return (
    <Box p={10} maxW="1200px" mx="auto">
      {/* Header */}
      <Box mb={8}>
        <Text
          fontSize="4xl"
          fontWeight="bold"
          bgGradient="linear(to-r, white, gray.400)"
          bgClip="text"
          letterSpacing="-1px"
        >
          Create Image
        </Text>
        <Text color="gray.500" mt={2}>
          Transform your ideas into stunning visuals with AI
        </Text>
      </Box>

      {/* Main Card */}
      <Box
        bg="linear-gradient(135deg, rgba(25,25,35,0.8) 0%, rgba(15,15,25,0.9) 100%)"
        p={8}
        borderRadius="24px"
        border="1px solid"
        borderColor="rgba(255,255,255,0.08)"
        boxShadow="0 25px 50px -12px rgba(0,0,0,0.5)"
        mb={8}
      >
        <VStack gap={6} align="stretch">
          {/* Mode Switcher */}
          <HStack gap={4} mb={2}>
            <Box
              as="button"
              onClick={() => setMode('prompt')}
              px={5}
              py={2.5}
              borderRadius="12px"
              bg={mode === 'prompt' ? 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)' : 'rgba(255,255,255,0.05)'}
              border="1px solid"
              borderColor={mode === 'prompt' ? 'transparent' : 'rgba(255,255,255,0.1)'}
              color={mode === 'prompt' ? 'white' : 'gray.400'}
              fontWeight="600"
              fontSize="sm"
              transition="all 0.2s"
              _hover={{ bg: mode === 'prompt' ? undefined : 'rgba(255,255,255,0.08)' }}
            >
              Create Prompt
            </Box>
            <Box
              as="button"
              onClick={() => setMode('image')}
              px={5}
              py={2.5}
              borderRadius="12px"
              bg={mode === 'image' ? 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)' : 'rgba(255,255,255,0.05)'}
              border="1px solid"
              borderColor={mode === 'image' ? 'transparent' : 'rgba(255,255,255,0.1)'}
              color={mode === 'image' ? 'white' : 'gray.400'}
              fontWeight="600"
              fontSize="sm"
              transition="all 0.2s"
              _hover={{ bg: mode === 'image' ? undefined : 'rgba(255,255,255,0.08)' }}
            >
              Generate Image
            </Box>
          </HStack>

          {/* Prompt Input */}
          <Box>
            <Text fontWeight="600" color="white" mb={3}>
              {mode === 'prompt' ? 'Your Idea' : 'Image Prompt'}
            </Text>
            <Box position="relative">
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="A majestic mountain landscape at sunset with golden light..."
                rows={5}
                bg="rgba(255,255,255,0.03)"
                border="1px solid"
                borderColor="rgba(255,255,255,0.08)"
                borderRadius="16px"
                p={5}
                pb={referenceImagePreview ? "70px" : 5}
                fontSize="md"
                color="white"
                _placeholder={{ color: 'gray.600' }}
                _hover={{ borderColor: 'rgba(139,92,246,0.3)' }}
                _focus={{
                  borderColor: '#8B5CF6',
                  boxShadow: '0 0 0 3px rgba(139,92,246,0.15)',
                  outline: 'none'
                }}
                transition="all 0.2s"
                resize="none"
              />
              {/* Reference image preview inside textarea */}
              {referenceImagePreview && (
                <Box
                  position="absolute"
                  bottom={3}
                  left={3}
                  borderRadius="8px"
                  overflow="hidden"
                  border="2px solid rgba(139,92,246,0.5)"
                  bg="#0A0A12"
                >
                  <Box position="relative">
                    <Image
                      src={referenceImagePreview}
                      alt="Reference"
                      h="50px"
                      w="50px"
                      objectFit="cover"
                    />
                    <Box
                      as="button"
                      position="absolute"
                      top={-1}
                      right={-1}
                      bg="rgba(239,68,68,0.9)"
                      color="white"
                      borderRadius="full"
                      p={0.5}
                      onClick={clearReferenceImage}
                      _hover={{ bg: '#EF4444' }}
                      cursor="pointer"
                    >
                      <FiX size={10} />
                    </Box>
                  </Box>
                </Box>
              )}
              {/* Upload icon for Gemini - bottom right */}
              {selectedModel === 'gemini' && (
                <Box
                  position="absolute"
                  bottom={3}
                  right={3}
                >
                  <Box
                    as="label"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    w="36px"
                    h="36px"
                    borderRadius="10px"
                    bg={referenceImagePreview ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.05)'}
                    border="1px solid"
                    borderColor={referenceImagePreview ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.1)'}
                    cursor="pointer"
                    transition="all 0.2s"
                    _hover={{ bg: 'rgba(139,92,246,0.2)', borderColor: 'rgba(139,92,246,0.4)' }}
                    title="Add reference image for style transfer"
                  >
                    <FiUpload size={16} color={referenceImagePreview ? '#A78BFA' : '#6B7280'} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                  </Box>
                </Box>
              )}
            </Box>
          </Box>

          {/* Options Row - changes based on mode */}
          {mode === 'prompt' ? (
            <Box>
              <Text fontWeight="600" color="white" mb={3} fontSize="sm">Prompt Style</Text>
              <CustomSelect
                options={promptStyleOptions}
                value={promptStyle}
                onChange={setPromptStyle}
                placeholder="Select style"
              />
            </Box>
          ) : (
            <Grid templateColumns="repeat(2, 1fr)" gap={4}>
              <Box>
                <Text fontWeight="600" color="white" mb={3} fontSize="sm">Image Model</Text>
                <CustomSelect
                  options={modelOptions}
                  value={selectedModel}
                  onChange={setSelectedModel}
                  placeholder="Select model"
                />
              </Box>
              <Box>
                <Text fontWeight="600" color="white" mb={3} fontSize="sm">Aspect Ratio</Text>
                <CustomSelect
                  options={aspectRatioOptions}
                  value={aspectRatio}
                  onChange={setAspectRatio}
                  placeholder="Select ratio"
                />
              </Box>
            </Grid>
          )}

          {/* Action Button - changes based on mode */}
          <Button
            onClick={mode === 'prompt' ? handleEnhancePrompt : handleGenerate}
            disabled={(mode === 'prompt' ? isEnhancing : isGenerating) || !prompt.trim()}
            h="60px"
            bg="linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)"
            color="white"
            fontSize="lg"
            fontWeight="600"
            borderRadius="16px"
            _hover={{
              transform: 'translateY(-2px)',
              boxShadow: '0 20px 40px rgba(139,92,246,0.4)',
            }}
            _active={{ transform: 'translateY(0)' }}
            _disabled={{ opacity: 0.5, cursor: 'not-allowed', transform: 'none' }}
            transition="all 0.2s"
            leftIcon={(mode === 'prompt' ? isEnhancing : isGenerating) ? <Spinner size="sm" /> : (mode === 'prompt' ? <FiStar /> : <FiZap />)}
          >
            {mode === 'prompt'
              ? (isEnhancing ? 'Creating Prompt...' : 'Create Prompt with Claude Opus')
              : (isGenerating ? 'Generating...' : 'Generate Image')
            }
          </Button>
        </VStack>
      </Box>

      {/* Mini Gallery */}
      <Box
        bg="linear-gradient(135deg, rgba(25,25,35,0.5) 0%, rgba(15,15,25,0.6) 100%)"
        p={6}
        borderRadius="20px"
        border="1px solid"
        borderColor="rgba(255,255,255,0.06)"
      >
        <MiniGallery
          images={images}
          onDelete={onDeleteImage}
          onRefresh={onRefresh}
          isLoading={isLoadingGallery}
          pagination={pagination}
          onPageChange={onPageChange}
        />
      </Box>

      {/* Shortcut hint */}
      <Text fontSize="sm" color="gray.600" textAlign="center" mt={6}>
        Press <Box as="span" color="gray.400" fontFamily="mono">Ctrl+Enter</Box> to generate quickly
      </Text>
    </Box>
  )
}

function GalleryPanel({ images, pagination, onPageChange, onRefresh, onDelete, isLoading }) {
  return (
    <Box p={10}>
      <HStack justify="space-between" mb={8}>
        <Box>
          <Text
            fontSize="4xl"
            fontWeight="bold"
            bgGradient="linear(to-r, white, gray.400)"
            bgClip="text"
            letterSpacing="-1px"
          >
            Gallery
          </Text>
          <Text color="gray.500" mt={1}>
            {pagination.total} images generated
          </Text>
        </Box>
        <Button
          onClick={onRefresh}
          variant="ghost"
          color="gray.400"
          _hover={{ color: 'white', bg: 'rgba(255,255,255,0.05)' }}
          borderRadius="12px"
          leftIcon={<FiRefreshCw />}
        >
          Refresh
        </Button>
      </HStack>

      {isLoading ? (
        <Flex justify="center" align="center" minH="400px">
          <VStack gap={4}>
            <Spinner size="xl" color="#8B5CF6" thickness="3px" />
            <Text color="gray.500">Loading images...</Text>
          </VStack>
        </Flex>
      ) : images.length === 0 ? (
        <Flex justify="center" align="center" minH="400px" direction="column" gap={4}>
          <Box p={6} borderRadius="full" bg="rgba(139,92,246,0.1)">
            <FiImage size={48} color="#8B5CF6" />
          </Box>
          <Text color="gray.400" fontSize="lg">No images yet</Text>
          <Text color="gray.600">Start generating to fill your gallery</Text>
        </Flex>
      ) : (
        <>
          <Grid templateColumns="repeat(auto-fill, minmax(220px, 1fr))" gap={5}>
            {images.map((image) => (
              <ImageCard key={image.filename} image={image} onDelete={onDelete} />
            ))}
          </Grid>

          {pagination.totalPages > 1 && (
            <HStack justify="center" mt={10} gap={2}>
              <Button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={!pagination.hasPrev}
                variant="ghost"
                color="gray.400"
                _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
                _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
                borderRadius="10px"
              >
                <FiChevronLeft />
              </Button>

              {[...Array(Math.min(pagination.totalPages, 7))].map((_, i) => {
                let pageNum
                if (pagination.totalPages <= 7) {
                  pageNum = i + 1
                } else if (pagination.page <= 4) {
                  pageNum = i + 1
                } else if (pagination.page >= pagination.totalPages - 3) {
                  pageNum = pagination.totalPages - 6 + i
                } else {
                  pageNum = pagination.page - 3 + i
                }

                if (pageNum < 1 || pageNum > pagination.totalPages) return null

                return (
                  <Button
                    key={pageNum}
                    onClick={() => onPageChange(pageNum)}
                    variant={pageNum === pagination.page ? 'solid' : 'ghost'}
                    bg={pageNum === pagination.page ? 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)' : 'transparent'}
                    color={pageNum === pagination.page ? 'white' : 'gray.400'}
                    _hover={{
                      bg: pageNum === pagination.page ? undefined : 'rgba(255,255,255,0.05)',
                      color: 'white'
                    }}
                    borderRadius="10px"
                    minW="40px"
                  >
                    {pageNum}
                  </Button>
                )
              })}

              <Button
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={!pagination.hasNext}
                variant="ghost"
                color="gray.400"
                _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
                _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
                borderRadius="10px"
              >
                <FiChevronRight />
              </Button>
            </HStack>
          )}
        </>
      )}
    </Box>
  )
}

function SettingsPanel() {
  return (
    <Box p={10} maxW="700px">
      <Box mb={8}>
        <Text
          fontSize="4xl"
          fontWeight="bold"
          bgGradient="linear(to-r, white, gray.400)"
          bgClip="text"
          letterSpacing="-1px"
        >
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
          <Text fontSize="lg" fontWeight="600" color="white" mb={5}>Available Models</Text>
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
                <Text fontWeight="500" color="white">Gemini 3 Pro Image</Text>
                <Text fontSize="sm" color="gray.500">via Google AI (Default)</Text>
              </Box>
              <Box px={3} py={1} borderRadius="full" bg="rgba(34,197,94,0.1)" border="1px solid" borderColor="rgba(34,197,94,0.2)">
                <Text fontSize="xs" color="#22C55E" fontWeight="500">Active</Text>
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
                <Text fontWeight="500" color="white">Flux 1.1 Pro Ultra</Text>
                <Text fontSize="sm" color="gray.500">via Replicate</Text>
              </Box>
              <Box px={3} py={1} borderRadius="full" bg="rgba(34,197,94,0.1)" border="1px solid" borderColor="rgba(34,197,94,0.2)">
                <Text fontSize="xs" color="#22C55E" fontWeight="500">Active</Text>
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
          <Text fontSize="lg" fontWeight="600" color="white" mb={3}>Image Compression</Text>
          <Text color="gray.400" lineHeight="1.7">
            All generated images automatically create a compressed version (80% JPEG quality).
            Download "Original" for full quality or "Compressed" for smaller file size.
          </Text>
        </Box>
      </VStack>
    </Box>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState('generate')
  const [images, setImages] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    hasNext: false,
    hasPrev: false
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoadingGallery, setIsLoadingGallery] = useState(false)

  const fetchImages = useCallback(async (page = 1) => {
    setIsLoadingGallery(true)
    try {
      const response = await axios.get(`${API_URL}/images?page=${page}&perPage=24`)
      setImages(response.data.items)
      setPagination({
        page: response.data.page,
        totalPages: response.data.totalPages,
        total: response.data.total,
        hasNext: response.data.hasNext,
        hasPrev: response.data.hasPrev
      })
    } catch (error) {
      console.error('Error fetching images:', error)
    } finally {
      setIsLoadingGallery(false)
    }
  }, [])

  useEffect(() => {
    fetchImages()
  }, [fetchImages])

  const handleGenerate = async (prompt, aspectRatio, model, referenceImageBase64 = null) => {
    setIsGenerating(true)
    try {
      const endpoint = model === 'gemini' ? '/generate/gemini' : '/generate/replicate'
      const payload = { prompt, aspectRatio }

      if (model === 'gemini' && referenceImageBase64) {
        payload.referenceImage = referenceImageBase64
      }

      await axios.post(`${API_URL}${endpoint}`, payload)
      fetchImages()
    } catch (error) {
      console.error('Error generating image:', error)
      alert(error.response?.data?.error || 'Failed to generate image')
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePageChange = (page) => {
    fetchImages(page)
  }

  const handleDeleteImage = async (filename) => {
    if (!confirm('Delete this image?')) return
    try {
      await axios.delete(`${API_URL}/images/${filename}`)
      fetchImages(pagination.page)
    } catch (error) {
      console.error('Error deleting image:', error)
    }
  }

  return (
    <Flex minH="100vh" bg="linear-gradient(135deg, #0A0A12 0%, #12121A 50%, #0A0A12 100%)">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <Box flex={1} overflowY="auto" minH="100vh">
        {activeTab === 'generate' && (
          <GeneratePanel
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            images={images}
            onDeleteImage={handleDeleteImage}
            onRefresh={() => fetchImages(pagination.page)}
            isLoadingGallery={isLoadingGallery}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}

        {activeTab === 'gallery' && (
          <GalleryPanel
            images={images}
            pagination={pagination}
            onPageChange={fetchImages}
            onRefresh={() => fetchImages(pagination.page)}
            onDelete={handleDeleteImage}
            isLoading={isLoadingGallery}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel />
        )}
      </Box>
    </Flex>
  )
}

export default App
