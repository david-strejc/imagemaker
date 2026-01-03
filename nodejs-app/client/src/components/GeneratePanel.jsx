import { useState } from 'react'
import {
  Box,
  Button,
  Grid,
  HStack,
  Image,
  Spinner,
  Text,
  Textarea,
  VStack,
  Flex,
} from '@chakra-ui/react'
import { FiEdit, FiStar, FiUpload, FiX, FiZap } from 'react-icons/fi'
import { CustomSelect } from './CustomSelect.jsx'
import { MiniGallery } from './MiniGallery.jsx'
import { aspectRatioOptions, modelOptions, promptStyleOptions } from '../constants/options.js'
import { api } from '../api.js'

export function GeneratePanel({
  onGenerate,
  isGenerating,
  images,
  onDeleteImage,
  onRefresh,
  isLoadingGallery,
  pagination,
  onPageChange,
}) {
  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [selectedModel, setSelectedModel] = useState('gemini')
  const [promptStyle, setPromptStyle] = useState('none')
  const [mode, setMode] = useState('prompt') // 'prompt', 'image', or 'modify'
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [referenceImage, setReferenceImage] = useState(null)
  const [referenceImagePreview, setReferenceImagePreview] = useState(null)
  const [modifyImageUrl, setModifyImageUrl] = useState(null)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setReferenceImage(file)
      const reader = new FileReader()
      reader.onloadend = () => setReferenceImagePreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const clearReferenceImage = () => {
    setReferenceImage(null)
    setReferenceImagePreview(null)
  }

  const handleReuseImage = (image) => {
    setModifyImageUrl(image.url)
    setReferenceImagePreview(image.url)
    setReferenceImage(image.url) // Store URL, will convert later
    setSelectedModel('gemini')
    setPrompt('')
    setMode('modify')
  }

  const clearModifyImage = () => {
    setModifyImageUrl(null)
    setReferenceImage(null)
    setReferenceImagePreview(null)
  }

  const resetForm = () => {
    setPrompt('')
    setReferenceImage(null)
    setReferenceImagePreview(null)
    setModifyImageUrl(null)
    setMode('prompt')
    setPromptStyle('none')
  }

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return
    setIsEnhancing(true)
    try {
      const response = await api.post('/enhance-prompt', { prompt, style: promptStyle })
      setPrompt(response.data.enhancedPrompt)
      setMode('image')
    } catch (error) {
      console.error('Error enhancing prompt:', error)
    } finally {
      setIsEnhancing(false)
    }
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    const convertToBase64 = (fileOrUrl) =>
      new Promise((resolve, reject) => {
        if (typeof fileOrUrl === 'string') {
          fetch(fileOrUrl)
            .then((r) => r.blob())
            .then((blob) => {
              const reader = new FileReader()
              reader.onloadend = () => resolve(reader.result.split(',')[1])
              reader.onerror = reject
              reader.readAsDataURL(blob)
            })
            .catch(reject)
          return
        }
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result.split(',')[1])
        reader.onerror = reject
        reader.readAsDataURL(fileOrUrl)
      })

    if (mode === 'modify' && modifyImageUrl) {
      try {
        const base64 = await convertToBase64(modifyImageUrl)
        const success = await onGenerate(prompt, aspectRatio, 'gemini', base64)
        if (success) resetForm()
      } catch (error) {
        console.error('Error fetching image:', error)
      }
      return
    }

    if (selectedModel === 'gemini' && referenceImage && typeof referenceImage !== 'string') {
      const base64 = await convertToBase64(referenceImage)
      const success = await onGenerate(prompt, aspectRatio, selectedModel, base64)
      if (success) resetForm()
    } else {
      const success = await onGenerate(prompt, aspectRatio, selectedModel, null)
      if (success) resetForm()
    }
  }

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleGenerate()
    }
  }

  return (
    <Box p={{ base: 4, md: 6, lg: 10 }} maxW="1200px" mx="auto">
      <Box mb={{ base: 5, md: 8 }}>
        <Text fontSize={{ base: '2xl', md: '3xl', lg: '4xl' }} fontWeight="bold" bgGradient="linear(to-r, white, gray.400)" bgClip="text" letterSpacing="-1px">
          Create Image
        </Text>
        <Text color="gray.500" mt={2} fontSize={{ base: 'sm', md: 'md' }}>
          Transform your ideas into stunning visuals with AI
        </Text>
      </Box>

      <Box
        bg="linear-gradient(135deg, rgba(25,25,35,0.8) 0%, rgba(15,15,25,0.9) 100%)"
        p={{ base: 4, md: 6, lg: 8 }}
        borderRadius={{ base: '16px', md: '24px' }}
        border="1px solid"
        borderColor="rgba(255,255,255,0.08)"
        boxShadow="0 25px 50px -12px rgba(0,0,0,0.5)"
        mb={{ base: 5, md: 8 }}
      >
        <VStack gap={6} align="stretch">
          <HStack gap={3} mb={2} flexWrap="wrap">
            {[
              { id: 'prompt', label: 'Create Prompt', icon: <FiStar size={14} /> },
              { id: 'image', label: 'Generate Image', icon: <FiZap size={14} /> },
              {
                id: 'modify',
                label: 'Modify Image',
                icon: (
                  <Flex align="center" gap={1.5}>
                    <FiEdit size={14} />
                    {modifyImageUrl && <Box w="6px" h="6px" borderRadius="full" bg="#22C55E" />}
                  </Flex>
                ),
              },
            ].map(({ id, label, icon }) => (
              <Box
                key={id}
                as="button"
                onClick={() => setMode(id)}
                px={4}
                py={2.5}
                borderRadius="12px"
                bg={mode === id ? 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)' : 'rgba(255,255,255,0.05)'}
                border="1px solid"
                borderColor={mode === id ? 'transparent' : 'rgba(255,255,255,0.1)'}
                color={mode === id ? 'white' : 'gray.400'}
                fontWeight="600"
                fontSize="sm"
                transition="all 0.2s"
                _hover={{ bg: mode === id ? undefined : 'rgba(255,255,255,0.08)' }}
              >
                <HStack gap={2}>
                  {icon}
                  <Text>{label}</Text>
                </HStack>
              </Box>
            ))}
          </HStack>

          <Box>
            <Text fontWeight="600" color="white" mb={3}>
              {mode === 'prompt' ? 'Your Idea' : mode === 'modify' ? 'Modification Instructions' : 'Image Prompt'}
            </Text>
            <Box position="relative">
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  mode === 'modify'
                    ? "Describe what you want to change... e.g., 'Change the background to blue' or 'Add a sunset'"
                    : 'A majestic mountain landscape at sunset with golden light...'
                }
                rows={5}
                bg="rgba(255,255,255,0.03)"
                border="1px solid"
                borderColor="rgba(255,255,255,0.08)"
                borderRadius="16px"
                p={5}
                pb={referenceImagePreview ? '70px' : 5}
                fontSize="md"
                color="white"
                _placeholder={{ color: 'gray.600' }}
                _hover={{ borderColor: 'rgba(139,92,246,0.3)' }}
                _focus={{
                  borderColor: '#8B5CF6',
                  boxShadow: '0 0 0 3px rgba(139,92,246,0.15)',
                  outline: 'none',
                }}
                transition="all 0.2s"
                resize="none"
              />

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
                      h={mode === 'modify' ? '80px' : '50px'}
                      w={mode === 'modify' ? '80px' : '50px'}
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
                      onClick={mode === 'modify' ? clearModifyImage : clearReferenceImage}
                      _hover={{ bg: '#EF4444' }}
                      cursor="pointer"
                    >
                      <FiX size={10} />
                    </Box>
                  </Box>
                </Box>
              )}

              {selectedModel === 'gemini' && (
                <Box position="absolute" bottom={3} right={3}>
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
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                  </Box>
                </Box>
              )}
            </Box>
          </Box>

          {mode === 'prompt' ? (
            <Box>
              <Text fontWeight="600" color="white" mb={3} fontSize="sm">
                Prompt Style
              </Text>
              <CustomSelect options={promptStyleOptions} value={promptStyle} onChange={setPromptStyle} placeholder="Select style" />
            </Box>
          ) : mode === 'modify' ? (
            <Box>
              <Text fontWeight="600" color="white" mb={3} fontSize="sm">
                Output Aspect Ratio
              </Text>
              <CustomSelect options={aspectRatioOptions} value={aspectRatio} onChange={setAspectRatio} placeholder="Select ratio" />
              {!modifyImageUrl && (
                <Text color="gray.500" fontSize="sm" mt={3}>
                  Select an image from the gallery below to modify it
                </Text>
              )}
            </Box>
          ) : (
            <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)' }} gap={4}>
              <Box>
                <Text fontWeight="600" color="white" mb={3} fontSize="sm">
                  Image Model
                </Text>
                <CustomSelect options={modelOptions} value={selectedModel} onChange={setSelectedModel} placeholder="Select model" />
              </Box>
              <Box>
                <Text fontWeight="600" color="white" mb={3} fontSize="sm">
                  Aspect Ratio
                </Text>
                <CustomSelect options={aspectRatioOptions} value={aspectRatio} onChange={setAspectRatio} placeholder="Select ratio" />
              </Box>
            </Grid>
          )}

          <Button
            onClick={mode === 'prompt' ? handleEnhancePrompt : handleGenerate}
            disabled={(mode === 'prompt' ? isEnhancing : isGenerating) || !prompt.trim() || (mode === 'modify' && !modifyImageUrl)}
            h={{ base: '50px', md: '60px' }}
            bg="linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)"
            color="white"
            fontSize={{ base: 'md', md: 'lg' }}
            fontWeight="600"
            borderRadius={{ base: '12px', md: '16px' }}
            _hover={{
              transform: 'translateY(-2px)',
              boxShadow: '0 20px 40px rgba(139,92,246,0.4)',
            }}
            _active={{ transform: 'translateY(0)' }}
            _disabled={{ opacity: 0.5, cursor: 'not-allowed', transform: 'none' }}
            transition="all 0.2s"
            leftIcon={
              (mode === 'prompt' ? isEnhancing : isGenerating) ? (
                <Spinner size="sm" />
              ) : mode === 'prompt' ? (
                <FiStar />
              ) : mode === 'modify' ? (
                <FiEdit />
              ) : (
                <FiZap />
              )
            }
          >
            {mode === 'prompt'
              ? isEnhancing
                ? 'Creating Prompt...'
                : 'Create Prompt with Claude Opus'
              : mode === 'modify'
              ? isGenerating
                ? 'Modifying Image...'
                : 'Modify Image with Gemini'
              : isGenerating
              ? 'Generating...'
              : 'Generate Image'}
          </Button>
        </VStack>
      </Box>

      <Box
        bg="linear-gradient(135deg, rgba(25,25,35,0.5) 0%, rgba(15,15,25,0.6) 100%)"
        p={{ base: 4, md: 6 }}
        borderRadius={{ base: '16px', md: '20px' }}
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
          onReuse={handleReuseImage}
        />
      </Box>

      <Text fontSize={{ base: 'xs', md: 'sm' }} color="gray.600" textAlign="center" mt={{ base: 4, md: 6 }} display={{ base: 'none', md: 'block' }}>
        Press <Box as="span" color="gray.400" fontFamily="mono">Ctrl+Enter</Box> to generate quickly
      </Text>
    </Box>
  )
}
