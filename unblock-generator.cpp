#include <algorithm>
#include <array>
#include <cstdint>
#include <iostream>
#include <string>
#include <queue>
#include <random>
#include <unordered_map>
#include <unordered_set>
#include <vector>

using Bits = std::uint64_t;
struct Block {
    int x,y,vertical,length;
    std::array<Bits,6> masks{};
};
struct Puzzle {
    std::vector<Block> blocks;
    int optimum = 0;
};

// Shortest accepted solution: 22 moves for Hard, 32 for Master.
int minimum = 22;

Puzzle findPuzzle(std::mt19937& random) {
    std::vector<Block> blocks{{4,2,0,2}};
    Bits used=(1ULL<<16)|(1ULL<<17);
    for(int k=0;k<75;k++){
        Block block{int(random()%6),int(random()%6),int(random()%2),int(random()%3==0?3:2)};
        if((!block.vertical && block.y==2) ||
           (block.vertical?block.y:block.x)+block.length>6) continue;
        Bits cells=0;
        for(int i=0;i<block.length;i++){
            int x=block.x+(1-block.vertical)*i,y=block.y+block.vertical*i;
            cells|=1ULL<<(6*y+x);
        }
        if(!(used&cells)){used|=cells;blocks.push_back(block);}
    }

    Bits start=0;
    for(std::size_t k=0;k<blocks.size();k++){
        Block& block=blocks[k];
        start|=Bits(block.vertical?block.y:block.x)<<(k*3);
        for(int p=0;p+block.length<=6;p++)for(int i=0;i<block.length;i++){
            int x=block.vertical?block.x:p+i,y=block.vertical?p+i:block.y;
            block.masks[p]|=1ULL<<(6*y+x);
        }
    }

    std::vector<Bits> states{start};
    std::unordered_map<Bits,int> index{{start,0}};
    std::vector<std::vector<int>> adjacency(1);
    std::vector<int> goals;
    for(std::size_t n=0;n<states.size();n++){
        Bits current=states[n],occupied=0;
        if((current&7)==4)goals.push_back(n);
        for(std::size_t k=0;k<blocks.size();k++)
            occupied|=blocks[k].masks[(current>>(3*k))&7];
        for(std::size_t k=0;k<blocks.size();k++){
            int old=(current>>(3*k))&7;
            Bits others=occupied^blocks[k].masks[old];
            for(int direction : {-1,1})for(int position=old+direction;position>=0&&position+blocks[k].length<=6;position+=direction){
                if(others&blocks[k].masks[position])break;
                Bits next=(current&~(7ULL<<(3*k)))|(Bits(position)<<(3*k));
                auto entry=index.emplace(next,states.size());
                if(entry.second){
                    states.push_back(next);
                    adjacency.emplace_back();
                    if(states.size()>4500)return {};
                }
                adjacency[n].push_back(entry.first->second);
            }
        }
    }

    auto distance = [&](bool forbidRetreat){
        std::vector<int> result(states.size(),-1);
        std::queue<int> queue;
        for(int goal:goals){result[goal]=0;queue.push(goal);}
        while(!queue.empty()){
            int later=queue.front();queue.pop();
            for(int earlier:adjacency[later]){
                if(result[earlier]>=0 || (forbidRetreat && (states[earlier]&7)>(states[later]&7)))continue;
                result[earlier]=result[later]+1;
                queue.push(earlier);
            }
        }
        return result;
    };
    auto full=distance(false), noRetreat=distance(true);
    int best=-1;
    for(std::size_t i=0;i<states.size();i++){
        if(noRetreat[i]!=-1 || full[i]<minimum || (best>=0 && full[best]>=full[i]))continue;
        best=i;
    }
    if(best<0)return {};
    for(std::size_t k=0;k<blocks.size();k++){
        int p=(states[best]>>(3*k))&7;
        Block& block=blocks[k];
        (block.vertical?block.y:block.x)=p;
    }
    return {blocks,full[best]};
}

int main(int argc,char** argv){
    // Usage: unblock-generator [seed] [minimum moves] [count]
    std::mt19937 random(argc>1?std::stoi(argv[1]):1382137);
    if(argc>2)minimum=std::stoi(argv[2]);
    unsigned wanted=argc>3?std::stoi(argv[3]):12;
    std::vector<Puzzle> pool;
    std::unordered_set<std::string> geometry;
    for(int i=0;pool.size()<wanted;i++){
        auto p=findPuzzle(random);
        if(!p.optimum)continue;
        std::vector<std::string> profiles;
        for(const auto& block:p.blocks)
            profiles.push_back(std::to_string(block.vertical)+":"+std::to_string(block.vertical?block.x:block.y)+":"+std::to_string(block.length));
        std::sort(profiles.begin(),profiles.end());
        std::string key;
        for(auto& profile:profiles)key+=profile+"-";
        if(!geometry.insert(key).second)continue;
        std::cerr<<pool.size()+1<<" at "<<i<<" with "<<p.optimum<<" moves\n";
        pool.push_back(p);
    }
    std::sort(pool.begin(),pool.end(),[](auto& a,auto& b){return a.optimum<b.optimum;});
    std::cout<<"[";
    for(unsigned i=argc>1?0:2;i<pool.size();i++){
        if(i>(argc>1?0:2))std::cout<<",";
        std::cout<<"[";
        for(unsigned j=0;j<pool[i].blocks.size();j++){
            if(j)std::cout<<",";
            auto& b=pool[i].blocks[j];
            std::cout<<"["<<b.x<<","<<b.y<<","<<b.vertical<<","<<b.length<<"]";
        }
        std::cout<<"]";
    }
    std::cout<<"]\n";
}
