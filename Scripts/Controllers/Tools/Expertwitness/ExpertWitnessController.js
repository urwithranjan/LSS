lssMvcApp.controllerProvider.register("ExpertWitnessCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', '$timeout', function ($scope, $controller, $parse, $http, commonLssService, $timeout) {
    updateTokens();
    var AddURL = "Views/Tools/ExpertWitness/_AddWitness.html";
    var matterlookupURL = "Views/Tools/ExpertWitness/_AddWitness.html";
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = localStorageService.get("commonLabels");
    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    });
    $scope.showMessage = true;
    $scope.showgrid = false;
    $scope.isSearchvisible = true;
    $scope.Callslider = function (expertid, flag) {
        if (flag) {
            $scope.hdr = $scope.Labels.addexperthdr;
        }
        else {
            $scope.hdr = $scope.Labels.exprtwitnessdetail;
        }
        localStorageService.add("ExpertId", expertid);
        localStorageService.add("flagforadd", flag);
        $scope.updateTime = Date.now();
        $scope.address = AddURL;
        $timeout(function () {
            $scope.navigateToContentTemplate();
        }, 200);
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
    }
    $scope.navigateToContentTemplate = function () {
        if ($scope.updateTime != "" && $scope.updateTime != undefined)
        return $scope.address + '?updated=' + $scope.updateTime;

    }

    $scope.ExpertWitness = "";
    $scope.ExpertWitness.State = "";
    $scope.ExpertWitness.RateType = "";
    $scope.ExpertWitness.Spceiallity = "";
    $scope.SubSpceiallity = "";
    $scope.ExpertWitness.RateTypeDetails = "";
    $scope.ExpertWitness.StateDetails = "";
    $scope.ExpertWitness.CertificateDetails = "";
    $scope.expandedRow = null;
    $scope.ExpertWitness.MetterActivity = "";
    $scope.Notes = "";
    $scope.ExpertWitnessID = "";
    $scope.RowID = 0;
    $scope.ProfessionalDesignationDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetProfessionaldesignationAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    });
    $scope.ExpertWitnessDataSource = function () {
        $.ajax({
            url: GetwitnessSupportdataAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId
            },
            dataType: "json",
            success: function (result) {
                $scope.ExpertWitness = result;
                $scope.ExpertWitness.State = result.State;
                $scope.ExpertWitness.RateType = result.RateType;
                $scope.ExpertWitness.Spceiallity = result.SpecialityWitness;
                BindControl();
                $scope.$apply();

            },
            error: function (result) {
            }
        });
    };
    $scope.ExpertWitnessDataSource();
    function BindControl() {
        $scope.$apply();
        $("#StateList").kendoComboBox({
            dataSource: { data: $scope.ExpertWitness.State },
            dataTextField: "State",
            dataValueField: "StateId",
            placeholder: $scope.Labels.placeholderforall,
            loadOnDemandSettings: {
                enabled: true
            }, autoBind: false,
            virtualization: true
        });
        $('#StateList').data("kendoComboBox").list.width("auto");
        $("#RateType").kendoComboBox({
            dataSource: { data: $scope.ExpertWitness.RateType },
            dataTextField: "RateTypeDesc",
            dataValueField: "RateTypeId",
            placeholder: $scope.Labels.placeholderforall,
            loadOnDemandSettings: {
                enabled: true
            }, autoBind: false,
            virtualization: true
        });
        $("#SpceialLity").kendoComboBox({
            dataSource: { data: $scope.ExpertWitness.Spceiallity },
            dataTextField: "SpecialityDesc",
            dataValueField: "SpecialityId",
            placeholder: $scope.Labels.placeholderforall,
            loadOnDemandSettings: {
                enabled: true
            }, autoBind: false,
            virtualization: true,
            change: function () {
                GetSubSpceialLity(String($("#SpceialLity").data("kendoComboBox").value()));
            }
        });
        $('#SpceialLity').data("kendoComboBox").list.width("auto");
    }
    function GetSubSpceialLity(SpceialLityId) {
        $.ajax({
            url: GetsubspecialityAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                SpecialityId: SpceialLityId
            },
            dataType: "json",
            success: function (result) {
                $scope.SubSpceiallity = result;
                BindSubSpceialLity();
                $scope.$apply();
            },
            error: function (result) {
            }
        });

    }
    function BindSubSpceialLity() {
        var t = $scope.SubSpceiallity;
        $("#SubSpceialLity").kendoComboBox({
            dataSource: { data: $scope.SubSpceiallity },
            dataTextField: "SubSpecialityDesc",
            dataValueField: "SubSpecialityId",
            loadOnDemandSettings: {
                enabled: true
            }, autoBind: false,
            virtualization: true
        });
        $('#SubSpceialLity').data("kendoComboBox").list.width("auto");
    }
    $scope.witnessGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Law Lookup Grid  Export', 'witnessGrid'));
    $scope.witnessGridOptions.dataSource = new kendo.data.DataSource({       
        transport: {
            read: {
                url: GetExportWitnessDetailsAPI,
                type: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8'
            },
            parameterMap: function (data, type) {
                $scope.gridData = $scope.takeGridData();
                return JSON.stringify($scope.gridData);
            }
        },
        pageSize: $scope.witnessGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    RowID: { type: "number"  },
                    Name: { type: "string" },
                    CityState: { type: "string", title: "cv" },
                    Spceiallity: { type: "string", title: "Spceiallity" },
                    SubSpceiallity: { type: "string", title: "  Sub Spceiallity" },
                    ReviewRate: { type: "string", title: " Review Rate", format: "{0:###.######}" },
                    Professionaldesignation: { type: "string", title: "Professional Designation" },
                    ExpertWitnessID: { type: "number", title: "Expert WitnessID" }
                }
            }
        }
    });
    $scope.witnessGridOptions.autoBind = false;
    $scope.witnessGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Law Lookup Grid Export', 'witnessGrid');

    }
    $scope.witnessGridOptions.columns = [
                { field: "RowID", title: "#" ,width:'50px'},
                 {
                     field: "Name",
                     title: $scope.Labels.NameLbl,
                     template: "<a style='cursor:pointer' ng-click=Callslider(#=data.ExpertWitnessID#,false)>#= data.Name# </a>"
                 },
                         {
                             field: "CityState",
                             title: $scope.Labels.citystate
                         }
                         ,
                         {
                             field: "Spceiallity",
                             title: $scope.Labels.SpecialityLbl
                         }
                         ,
                         {
                             field: "SubSpceiallity",
                             title: $scope.Labels.SubSpecialityLbl
                         }
                         ,
                         {
                             field: "ReviewRate",
                             title: $scope.Labels.ReviewRate,
                             format: "{0:###.######}"
                         }
                          
                          ,
                         {
                             field: "Professionaldesignation",
                             title: $scope.Labels.ProfessionalDesignationLbl
                         }

    ];


    $scope.takeGridDataMatter = function () {
        return {
            envId: localStorageService.get("userProfileData").EnvId,
            Lastname: Lastname
        }
    }
    $scope.takeGridData = function () {
        var Lastname = $("#LastName").val();
        var operator = "contains"
        var FirstName = $("#FirstName").val();
        if ($("#BeginWith").is(":checked")) {            
            operator = "beginwith";
        }
        else if ($("#Contains").is(":checked")) {            
            operator = "contains";
        }
        else if ($("#Exactmatch").is(":checked")) {
            operator = "exactmatch";
        }
        var SpceialLityId = $("#SpceialLity").val();
        if (SpceialLityId == "")
            SpceialLityId = "0";
        var SubSpceialLityId = $("#SubSpceialLity").val();
        if (SubSpceialLityId == "")
            SubSpceialLityId = "0";
        var StateId = $("#StateList").val();
        if (StateId == "")
            StateId = "0";
        var Cityname = $("#Cityname").val();
        var RateTypeId = $("#RateType").val();
        if (RateTypeId == "")
            RateTypeId = "0";
        var Mixrate = $("#Mixrate").val();
        if (Mixrate == "")
            Mixrate = "-1.0";
        var prodesignation = $("#Professionaldesignation").val();
        var EventMatter = localStorageService.get("EventMatter");
        if ((prodesignation == "" || prodesignation === null) && EventMatter == "WitnessGrid")
            prodesignation = 0;

        localStorageService.remove("EventMatter");
        return {
            envId: localStorageService.get("userProfileData").EnvId,
            Lastname: Lastname,
            FirstName: FirstName,
            SpceialLityId: SpceialLityId,
            SubSpceialLityId: SubSpceialLityId,
            StateId: StateId,
            Cityname: Cityname,
            RateTypeId: RateTypeId,
            Mixrate: Mixrate,
            prodesignation: prodesignation,
            operators: operator
        }
    }
    $scope.loadWitnessGrid = function () {
        $scope.showgrid = true;
        $scope.showMessage = false;
        localStorageService.add("EventMatter", "WitnessGrid");
        $scope.witnessGrid.dataSource.read();
        var panelbar = $("#searchpanelbar").data("kendoPanelBar");
        panelbar.collapse($("li", panelbar.element));
    }
   
    function BindExpertWitnesNote(Data) {
        $scope.$apply();
        $(".NoteGrid").kendoGrid({
            dataSource: Data,
            columns: [
                  {
                      field: "NotesDate",
                      title: "NotesDate"
                  },
            {
                field: "Author",
                title: "Author"
            },
            {
                field: "claimNo",
                title: "claimNo"
            }
            ,
            {
                field: "MatterId",
                title: "MatterId"
            }
            ,
            {
                field: "NotesText",
                title: "Text"
            }

            ]

        });
    }
    $scope.ClearSearch = function () {
        $scope.showMessage = true;
        $("#LastName").val("");
        $("#FirstName").val("");
        $("#SubSpceialLity").val("");
        $("#Cityname").val("");
        $("#Mixrate").val("");
        $("#Professionaldesignation").data("kendoComboBox").value("");
        $("#StateList").data("kendoComboBox").value("");
        $("#RateType").data("kendoComboBox").value("");
        $("#SpceialLity").data("kendoComboBox").value("");
    }
    $scope.ClearSearchMatter = function () {
        $("#FromDate").val("");
        $("#ToDate").val("");
        $("#matterSearch").val("");
    }
}]);