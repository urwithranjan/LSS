lssMvcApp.controllerProvider.register("matterclaimlookupCtrl", ['$scope', '$controller', '$rootScope', 'commonLssService', '$timeout', function ($scope, $controller, $rootScope, commonLssService, $timeout) {
    updateTokens();
    
    $scope.Labels = commonLssService.getCurrentLabels();
    var envid = localStorageService.get("userProfileData").EnvId;
    var expertid = 0;
    var empid = localStorageService.get("userProfileData").EmployeeId;
    $scope.ClaimListGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Event Type Grid Export', 'ClaimListGrid'));
    $scope.ClaimListGridOptions.columns = [

    {
        field: "MatterId", title: $scope.Labels.MatteridLbl,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
    },
     {
         field: "MatterName", title: $scope.Labels.mattername
     },
    {
        field: "ClaimNo", title: $scope.Labels.CalimNoLbl,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}
    },
     {
         title: $scope.Labels.relationshiplbl, template: '<label><input class="rdorelOptions" name="rdorelOptions"  type="radio" value="P" ng-model="dataItem.RelationshipInitial">&nbsp;&nbsp;<span class="label-span">plaintiff</span></label>&nbsp;&nbsp;' +
                                                   '<label><input  class="rdorelOptions" name="rdorelOptions"  type="radio" value="D" ng-model="dataItem.RelationshipInitial">&nbsp;&nbsp;<span class="label-span">Defence</span></label>'
     },

     { command: [{ text: " ", imageClass: "k-icon k-update", click: selectItem }], title: "Select", width: "100px" }

    ];

    $scope.ClaimListGridOptions.autoBind = false;
    $scope.isdisabled = false;
    $('input[name=rdoSearchOption]:radio').change(function () {
        if ($(this).val() == "I") {
            $scope.isdisabled = true;
            $scope.rdoSelectOptions = "E";
        }
        else
            $scope.isdisabled = false;
        $scope.$apply();
    });
   
    $scope.LoadCLGrid = function () {
        var Textvalue;
        var matterid=0;
        var ClaimNo = "";
        var mattername = "";
        switch ($scope.rdoSelectOptions) {
            case "B":
                Textvalue = $scope.searchvalue + "%";
                break;
            case "C":
                Textvalue = "%" + $scope.searchvalue + "%";
                break;
            default:
                Textvalue = $scope.searchvalue;
        }
        switch ($scope.rdoSearchOption) {
            case "I":
                matterid = Textvalue;
                break;
            case "N":
                ClaimNo = Textvalue;
                break;
            default:
                mattername = Textvalue;
        }


       
        $scope.LoadCliam = new kendo.data.DataSource({
            type: "json",

            transport: {

                read: function (options) {
                    $.ajax({
                        url: getSearchedMattersAPI,
                        data: {
                            envId: envid,
                            matterid: matterid,
                            ClaimNo: ClaimNo,
                            mattername: mattername,
                            expertid: expertid,
                            empid: empid,

                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {

                        }
                    });
                },

            },
            schema: {
                id: "",
                model: {
                    fields: {
                        MatterId: { type: "number" },
                        MatterName: { type: "string" },
                        ClaimNo: { type: "string" }
                    }
                }
            },
            pageSize: $scope.ClaimListGridOptions.pageable.pageSize

        });

    
      //  $scope.ClaimListGridOptions.dataSource = $scope.LoadClaimGrid;
      // $scope.ClaimListGridOptions.autobind = false;
        $('#ClaimListGrid').data('kendoGrid').setDataSource($scope.LoadCliam)
        $('#ClaimListGrid').data('kendoGrid').dataSource.read();
       $("#ClaimListGrid").data("kendoGrid").dataSource.sync();

        var panelbar = $("#panelbar").data("kendoPanelBar");
        panelbar.collapse($("li", panelbar.element));

    }
    $scope.isvalid = false;
   function selectItem(e) {
        if (e)
           e.preventDefault();

       var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
       if (dataItem.RelationshipInitial == null || dataItem.RelationshipInitial == "") {
           $scope.isvalid = true;
       
       }
       else {
           $scope.isvalid = false;
           var Matterrel = dataItem.MatterId + '~' + dataItem.RelationshipInitial + '#';
           $.ajax({
               url: GetMatterActivityAPI,
               data: {
                   envId: envid,
                   matterRelation: Matterrel
               },
               dataType: "json",
               success: function (result) {
                   $scope.$parent.setDataSource(true, result[0]);
                   $rootScope.modalInstance.dismiss('cancel');
               }
           });

       }
       $scope.$apply();
    }
    $scope.cancel = function () {
        $rootScope.modalInstance.dismiss('cancel');
    };
}]);