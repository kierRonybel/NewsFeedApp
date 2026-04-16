import {CompositeNavigationProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {RouteProp} from '@react-navigation/native';
import {Story} from '../features/articles/types';

export type ArticlesStackParamList = {
  ArticleList: undefined;
  ArticleDetail: {story: Story};
};

export type RootTabParamList = {
  NewsStack: undefined;
  Bookmarks: undefined;
};

export type ArticleListNavigationProp = NativeStackNavigationProp<
  ArticlesStackParamList,
  'ArticleList'
>;

export type ArticleDetailNavigationProp = NativeStackNavigationProp<
  ArticlesStackParamList,
  'ArticleDetail'
>;

export type ArticleDetailRouteProp = RouteProp<
  ArticlesStackParamList,
  'ArticleDetail'
>;

// Composite type that lets BookmarksScreen navigate into the NewsStack
// from the Bookmarks bottom tab context.
export type BookmarksNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<RootTabParamList, 'Bookmarks'>,
  NativeStackNavigationProp<ArticlesStackParamList>
>;
