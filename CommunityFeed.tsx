import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { communityAPI, CommunityPost, PostReaction } from '../../services/api/communityAPI';

interface CommunityFeedProps {
  userId?: string;
}

const CommunityFeed: React.FC<CommunityFeedProps> = ({ userId }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCommunityFeed();
  }, []);

  const loadCommunityFeed = async () => {
    try {
      setLoading(true);
      const feedPosts = await communityAPI.getCommunityFeed(userId || user?.id || '');
      setPosts(feedPosts);
    } catch (error) {
      console.error('Failed to load community feed:', error);
      Alert.alert('Error', 'Failed to load community feed. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadCommunityFeed();
  };

  const handleReaction = async (postId: string, emoji: string) => {
    if (!user?.id) return;

    try {
      await communityAPI.addReaction(postId, user.id, emoji);
      
      // Update local state
      setPosts(prevPosts => 
        prevPosts.map(post => {
          if (post.id === postId) {
            const existingReaction = post.reactions.find(r => r.userId === user.id);
            if (existingReaction) {
              // Update existing reaction
              return {
                ...post,
                reactions: post.reactions.map(r => 
                  r.userId === user.id ? { ...r, emoji } : r
                )
              };
            } else {
              // Add new reaction
              return {
                ...post,
                reactions: [...post.reactions, {
                  id: Date.now().toString(),
                  userId: user.id,
                  emoji,
                  timestamp: new Date().toISOString(),
                }]
              };
            }
          }
          return post;
        })
      );
    } catch (error) {
      console.error('Failed to add reaction:', error);
      Alert.alert('Error', 'Failed to add reaction. Please try again.');
    }
  };

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'milestone': return '🏆';
      case 'achievement': return '🎖️';
      case 'streak': return '🔥';
      case 'check_in_streak': return '✅';
      case 'success_story': return '⭐';
      case 'anniversary': return '🎂';
      default: return '🎉';
    }
  };

  const getPostColor = (type: string) => {
    switch (type) {
      case 'milestone': return '#FFD700';
      case 'achievement': return '#4CAF50';
      case 'streak': return '#FF6B35';
      case 'check_in_streak': return '#2196F3';
      case 'success_story': return '#9C27B0';
      case 'anniversary': return '#E91E63';
      default: return '#4CAF50';
    }
  };

  const renderReactionBar = (post: CommunityPost) => {
    const reactionCounts: { [key: string]: number } = {};
    post.reactions.forEach(reaction => {
      reactionCounts[reaction.emoji] = (reactionCounts[reaction.emoji] || 0) + 1;
    });

    const userReaction = post.reactions.find(r => r.userId === user?.id);
    const commonEmojis = ['👏', '🎉', '💪', '❤️', '🔥', '⭐'];

    return (
      <View style={styles.reactionContainer}>
        {/* Display existing reactions with counts */}
        <View style={styles.reactionCounts}>
          {Object.entries(reactionCounts).map(([emoji, count]) => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.reactionCount,
                userReaction?.emoji === emoji && styles.userReaction
              ]}
              onPress={() => handleReaction(post.id, emoji)}
            >
              <Text style={styles.reactionEmoji}>{emoji}</Text>
              <Text style={styles.reactionNumber}>{count}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick reaction buttons */}
        <View style={styles.quickReactions}>
          {commonEmojis.map(emoji => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.quickReactionButton,
                userReaction?.emoji === emoji && styles.userReaction
              ]}
              onPress={() => handleReaction(post.id, emoji)}
            >
              <Text style={styles.quickReactionEmoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderPost = (post: CommunityPost) => (
    <View key={post.id} style={[styles.postCard, { borderLeftColor: getPostColor(post.type) }]}>
      {/* Post Header */}
      <View style={styles.postHeader}>
        <View style={styles.postIconContainer}>
          <Text style={styles.postIcon}>{getPostIcon(post.type)}</Text>
        </View>
        <View style={styles.postHeaderText}>
          <Text style={styles.postTitle}>{post.title}</Text>
          <Text style={styles.postTimestamp}>
            {new Date(post.timestamp).toLocaleDateString()}
          </Text>
        </View>
      </View>

      {/* Post Content */}
      <Text style={styles.postContent}>{post.content}</Text>

      {/* Achievement Details */}
      {post.achievementDetails && (
        <View style={styles.achievementDetails}>
          <Text style={styles.achievementTitle}>
            🎯 {post.achievementDetails.title}
          </Text>
          <Text style={styles.achievementDescription}>
            {post.achievementDetails.description}
          </Text>
          {post.achievementDetails.daysAchieved && (
            <Text style={styles.achievementDays}>
              🗓️ {post.achievementDetails.daysAchieved} days sober
            </Text>
          )}
        </View>
      )}

      {/* Reactions */}
      {renderReactionBar(post)}

      {/* Encouragement Message */}
      <View style={styles.encouragementContainer}>
        <Text style={styles.encouragementText}>
          {post.encouragementMessage}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading community celebrations...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#4CAF50']}
          tintColor="#4CAF50"
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🎉 Community Celebrations</Text>
        <Text style={styles.headerSubtitle}>
          Celebrating our recovery warriors and their amazing achievements!
        </Text>
      </View>

      {posts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            No celebrations yet. Be the first to achieve a milestone! 🌟
          </Text>
        </View>
      ) : (
        <View style={styles.postsContainer}>
          {posts.map(renderPost)}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  postsContainer: {
    padding: 16,
  },
  postCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  postIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  postIcon: {
    fontSize: 24,
  },
  postHeaderText: {
    flex: 1,
  },
  postTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  postTimestamp: {
    fontSize: 14,
    color: '#666',
  },
  postContent: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
    marginBottom: 16,
  },
  achievementDetails: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  achievementDays: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2196F3',
  },
  reactionContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 12,
    marginBottom: 12,
  },
  reactionCounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  reactionCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  userReaction: {
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  reactionEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  reactionNumber: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  quickReactions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickReactionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickReactionEmoji: {
    fontSize: 20,
  },
  encouragementContainer: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  encouragementText: {
    fontSize: 14,
    color: '#2E7D32',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default CommunityFeed;