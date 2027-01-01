// Linux harness over TKMovesets2 (GPL-3.0) sources: decode a T7 0x64/0xC8 clip with TAnimUtils, convert like
// AnimPreview::FromT7, pose Kiloutre's mannequin with AnimPreview::Pose, print JSON {channels, joints}.
#include "Animations.hpp"
#include "AnimationReader.hpp"
#include "PreviewModel.hpp"
#include <cmath>
#include <cstdio>
#include <fstream>
#include <iterator>
#include <vector>
using namespace AnimPreview;
static std::array<double,3> ToEuler(const std::array<double,4>& q){
  return {std::atan2(2*(q[3]*q[0]+q[1]*q[2]),1-2*(q[0]*q[0]+q[1]*q[1])),
          std::asin(std::fmax(-1.0,std::fmin(1.0,2*(q[3]*q[1]-q[2]*q[0])))),
          std::atan2(2*(q[3]*q[2]+q[0]*q[1]),1-2*(q[1]*q[1]+q[2]*q[2]))};}
static bool IsPos(int c){return c==0||c==1||c==6;}
int main(int argc,char**argv){
  std::ifstream f(argv[1],std::ios::binary); std::vector<Byte> b((std::istreambuf_iterator<char>(f)),{});
  std::ifstream mf(argv[2],std::ios::binary); std::vector<Byte> mb((std::istreambuf_iterator<char>(mf)),{});
  Model model=Model::Load(mb);
  auto L=TAnimUtils::ReadAnimationLayout(b);
  printf("{\"type\":%d,\"bones\":%d,\"frames\":%u,\"joint_names\":[",L.type,L.bones,L.frames);
  for(size_t i=0;i<model.bones.size();++i)printf("%s\"%s\"",i?",":"",model.bones[i].name.c_str());
  printf("],\"frames_data\":[");
  std::vector<float> out(L.bones*3);
  TAnimUtils::AnimationReader reader(b);
  for(uint32_t fr=0;fr<L.frames;++fr){
    if(L.type==0x64){ if(TAnimUtils::FromMemory::ParseAnimation0x64(b,fr+1,out)!=L.bones){fprintf(stderr,"decode fail f%u\n",fr);return 1;} }
    else for(size_t c=0;c<out.size();++c) out[c]=reader.Read<float>(L.basePose+(size_t(fr)*L.bones*3+c)*4,L.swapped);
    Channels ch{};
    for(int c=0;c<23;++c){const float*v=&out[c*3];
      if(L.type!=0x64||IsPos(c)){ch[c*3]=v[0];ch[c*3+1]=v[1];ch[c*3+2]=v[2];continue;}
      double a=v[0],bb=v[1],cc=v[2],s=std::sin(cc/2);
      std::array<double,4> inv{-std::cos(a)*std::sin(bb)*s,std::sin(a)*s,-std::cos(a)*std::cos(bb)*s,std::cos(cc/2)};
      auto e=ToEuler(inv); for(int i=0;i<3;++i)ch[c*3+i]=float(e[i]);}
    auto pose=Pose(model,ch);
    printf("%s{\"ch\":[",fr?",":"");
    for(int i=0;i<69;++i)printf("%s%.6f",i?",":"",ch[i]);
    printf("],\"j\":[");
    for(size_t i=0;i<pose.size();++i)printf("%s[%.5f,%.5f,%.5f]",i?",":"",pose[i](0,3),pose[i](1,3),pose[i](2,3));
    printf("]}");
  }
  printf("]}\n"); return 0;}
