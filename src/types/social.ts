/** Modelos da interface local. Não representam respostas da API. */
export type SocialProfile = {
  id: string;
  username: string;
  name: string;
  bio: string;
  avatar: string | null;
};

export type SocialPost = {
  id: string;
  author: string;
  image: string;
  caption: string;
  time: string;
  likes: number;
  liked: boolean;
  comments: { author: string; text: string }[];
};
