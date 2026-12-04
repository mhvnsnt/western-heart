// tkm_bake: batch front end over TKMovesets2 (GPL-3.0, https://github.com/Kiloutre/TKMovesets) for
// tools/anim/t7_tkm_bake.py. Decodes T7 0x64/0xC8 body clips with TAnimUtils (ParseAnimation0x64 / raw 0xC8 floats),
// converts them like AnimPreview::FromT7 and poses Kiloutre's mannequin with AnimPreview::Pose (the C++ port of
// BlenderTekkenDirect's applyRotationFromAnimdata). Prints one JSON object per line:
//   line 1: {"bones":[names], "rest":[[16 floats row-major]...]}
//   then per clip file: {"file":..., "ok":true, "type":..., "frames":N, "ch":[[69]...], "pose":[[[16]...per bone]...]}
// usage: tkm_bake MANNEQUIN.bin CLIP.bin...
#include "Animations.hpp"
#include "AnimationReader.hpp"
#include "PreviewModel.hpp"
#include <cmath>
#include <cstdio>
#include <fstream>
#include <iterator>
#include <string>
#include <vector>
using namespace AnimPreview;
static std::array<double,3> ToEuler(const std::array<double,4>& q){
  return {std::atan2(2*(q[3]*q[0]+q[1]*q[2]),1-2*(q[0]*q[0]+q[1]*q[1])),
          std::asin(std::fmax(-1.0,std::fmin(1.0,2*(q[3]*q[1]-q[2]*q[0])))),
          std::atan2(2*(q[3]*q[2]+q[0]*q[1]),1-2*(q[1]*q[1]+q[2]*q[2]))};}
static bool IsPos(int c){return c==0||c==1||c==6;}
static void PrintMat(const Mat4& m){printf("[");for(int i=0;i<16;++i)printf("%s%.9g",i?",":"",m.m[i]);printf("]");}
static std::vector<Byte> ReadAll(const char* p){std::ifstream f(p,std::ios::binary);return std::vector<Byte>((std::istreambuf_iterator<char>(f)),{});}
int main(int argc,char**argv){
  if(argc<2){fprintf(stderr,"usage: tkm_bake MANNEQUIN.bin CLIP.bin...\n");return 2;}
  auto mb=ReadAll(argv[1]); Model model=Model::Load(mb);
  printf("{\"bones\":[");for(size_t i=0;i<model.bones.size();++i)printf("%s\"%s\"",i?",":"",model.bones[i].name.c_str());
  printf("],\"parents\":[");for(size_t i=0;i<model.bones.size();++i)printf("%s%d",i?",":"",model.bones[i].parent);
  printf("],\"rest\":[");for(size_t i=0;i<model.bones.size();++i){if(i)printf(",");PrintMat(model.bones[i].rest);}printf("]}\n");
  for(int k=2;k<argc;++k){
    auto b=ReadAll(argv[k]);
    try{
      auto L=TAnimUtils::ReadAnimationLayout(b);
      if(L.bones<23) throw std::runtime_error("fewer than 23 channels");
      if(L.type!=0x64&&L.type!=0xC8) throw std::runtime_error("not 0x64/0xC8");
      std::vector<float> out(L.bones*3); TAnimUtils::AnimationReader reader(b);
      std::string chs="[",poses="[";
      char buf[64];
      for(uint32_t fr=0;fr<L.frames;++fr){
        if(L.type==0x64){if(TAnimUtils::FromMemory::ParseAnimation0x64(b,fr+1,out)!=L.bones)throw std::runtime_error("decode failed");}
        else for(size_t c=0;c<out.size();++c)out[c]=reader.Read<float>(L.basePose+(size_t(fr)*L.bones*3+c)*4,L.swapped);
        Channels ch{};
        for(int c=0;c<23;++c){const float*v=&out[c*3];
          if(!std::isfinite(v[0])||!std::isfinite(v[1])||!std::isfinite(v[2]))throw std::runtime_error("nonfinite channel");
          if(L.type!=0x64||IsPos(c)){ch[c*3]=v[0];ch[c*3+1]=v[1];ch[c*3+2]=v[2];continue;}
          double a=v[0],bb=v[1],cc=v[2],s=std::sin(cc/2);
          std::array<double,4> inv{-std::cos(a)*std::sin(bb)*s,std::sin(a)*s,-std::cos(a)*std::cos(bb)*s,std::cos(cc/2)};
          auto e=ToEuler(inv);for(int i=0;i<3;++i)ch[c*3+i]=float(e[i]);}
        auto pose=Pose(model,ch);
        chs+=fr?",[":"[";for(int i=0;i<69;++i){snprintf(buf,sizeof buf,"%s%.9g",i?",":"",ch[i]);chs+=buf;}chs+="]";
        poses+=fr?",[":"[";
        for(size_t j=0;j<pose.size();++j){poses+=j?",[":"[";for(int i=0;i<16;++i){snprintf(buf,sizeof buf,"%s%.9g",i?",":"",pose[j].m[i]);poses+=buf;}poses+="]";}
        poses+="]";
      }
      printf("{\"file\":\"%s\",\"ok\":true,\"type\":%d,\"frames\":%u,\"ch\":%s],\"pose\":%s]}\n",argv[k],L.type,L.frames,chs.c_str(),poses.c_str());
    }catch(const std::exception& e){printf("{\"file\":\"%s\",\"ok\":false,\"error\":\"%s\"}\n",argv[k],e.what());}
  }
  return 0;}
