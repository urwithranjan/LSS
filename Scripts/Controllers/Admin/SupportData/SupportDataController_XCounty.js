lssMvcApp.controllerProvider.register("SupportData_X_CountyCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("Support Data");

    var preventAction = false;

    $scope.OldCode = "";

    $scope.gridXCounty_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridXCounty'));

    $scope.gridXCountyDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                var selectedTable = $('#cmbSupportDataTables').data("kendoComboBox").text();
                if (selectedTable !== '') {
                    $.ajax({
                        url: GetCountyMappingDataAPI,
                        data: {
                            strTableName: selectedTable
                        },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {

                            if (result !== null)
                                options.success(result);
                            else {
                                options.error(null);
                                $scope.showGridArea = false;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                        },
                        error: function (result) {
                            options.error(result);
                            $scope.showGridArea = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    });
                }
            },
            create: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("I", options);
            },
            update: function (options) {
                preventAction = false;          
                gridDataCreateOrUpdateEvent("U", options);
            }
        },
        //batch: true,
        schema: {
            model: {
                id: "Id",
                fields: {
                    Id: { hidden: true },
                    LitigationCountyId: { hidden: true },
                    LSSCountyId: { hidden: true },
                    Des: { hidden: false },
                    code: { hidden: false },
                    state: { hidden: false },
                    country: { hidden: false, defaultValue: { CountryCode: "USA", CountryName: "United States" } },
                    stateid: { hidden: false },
                    country_cd: { hidden: false },
                }
            }
        },
        pageSize: $scope.gridXCounty_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridXCounty_Options.dataSource = $scope.gridXCountyDataSource;
    $scope.gridXCounty_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridXCounty_Options.autoBind = false;
    $scope.gridXCounty_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridXCounty_Options.cancel = function (e) { preventAction = false; }
    $scope.gridXCounty_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridXCounty');
        $scope.Labels.Description = "Description";
        $("#gridXCounty").find('.k-grid-edit').css('display', 'none');
    }
  
    $scope.gridXCounty_Options.columns = [
         {
             field: "Id", title: "Litigation County", hidden: true
         },
        {
            field: "LitigationCountyId", title: "LSS County", hidden: true
        },
        {
            field: "LSSCountyId", title: "LSS County", hidden: true
        },
        {
            field: "country", title: "Country", editor: LSSCountryDropDownEditor
        },
        {
            field: "state", title: "State", editor: LSSStateDropDownEditor
        },
        {
            field: "Des", title: "LSS County", editor: LSSCountyDropDownEditor
        },
        {
            field: "Code", title: "Premonition Litigation County", editor: LitigationCountyDropDownEditor
        },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], width: "100px"
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {

        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridXCounty').data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Des;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var litigation_County_id = "";
        var county_id = "";
        if (alterFlag !== "D") {
            if ($("#litigationCounty").data("kendoDropDownList") !== null)
                litigation_County_id = $("#litigationCounty").data("kendoDropDownList").value();
            if ($("#lssCounty").data("kendoDropDownList") !== null)
                county_id = $("#lssCounty").data("kendoDropDownList").value();
        }
        if (alterFlag === "I") {
            sData = dataItem.Id + "##" + litigation_County_id + "##" + county_id;
        }
        else if (alterFlag === "U") {
            sData = dataItem.Id + "##" + litigation_County_id + "##" + county_id;
        }
        else if (alterFlag === "D") {
            sData = dataItem.Id + "##" + litigation_County_id + "##" + county_id;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    function LitigationCountyDropDownEditor(container, options) {
        var LitcountyCd = options.model.Code;
        $('<input id="litigationCounty" name="' + options.field + '"/>')
                .appendTo(container)
                    .kendoDropDownList({
                        autoBind: true,
                        dataTextField: "county_name",
                        dataValueField: "Prem_LitScan_County_id",
                        dataSource: {
                            transport: {
                                read: function (options) {
                                    Stateid = $("#lssState").val();
                                    $.ajax({
                                        url: GetAllLitigationCountyAPI,
                                        data: {
                                            envId: localStorageService.get("userProfileData").EnvId,
                                            State: Stateid
                                        },
                                        dataType: "json",
                                        success: function (result) {
                                            if (result !== null) {
                                                options.success(result);
                                            }
                                            else
                                                options.error(null);
                                        },
                                        error: function (result) {
                                            options.error(result);
                                        }
                                    });
                                }
                            }
                        },                    
                    });
    }

    function LSSCountyDropDownEditor(container, options) {     
        var countyCd = options.model.Des;
        $('<input id="lssCounty" name="' + options.field + '" />')
                        .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "Name",
                            dataValueField: "Id",
                            dataSource: {
                                transport: {
                                    read: function (options) {
                                        var Stateid = $("#lssState").val();
                                        $.ajax({
                                            url: GetLSSCountyAPI,
                                            data: {
                                                envId: localStorageService.get("userProfileData").EnvId,
                                                stateCode: Stateid,
                                            },
                                            
                                            dataType: "json",
                                            success: function (result) {
                                                if (result !== null) {
                                                    options.success(result);
                                                }
                                                else
                                                    options.error(null);
                                            },
                                            error: function (result) {
                                                options.error(result);
                                            }
                                        });
                                    }
                                }
                            },                 
                        });
    }

   

    function loadLssCountyDesc(e) {
        InvalidCounty = false;
        var parentStatename1 = $("#lssState").val();
        var child1 = $("#lssCounty").data("kendoDropDownList");
        child1.enable(true);
        $("#lssCounty").val("").data("kendoDropDownList").text("");

        var county = $("#lssCounty").data("kendoDropDownList");
        county.dataSource.read({
            envId: localStorageService.get("userProfileData").EnvId,
            stateCode: parentStatename1

        });
    }

    function loadLitigationCountyDesc(e) {
        InvalidLitCounty = false;
        var parentStatename = $("#lssState").val();
        var child = $("#litigationCounty").data("kendoDropDownList");
        child.enable(true);
        $("#litigationCounty").val("").data("kendoDropDownList").text("");

        var litcounty = $("#litigationCounty").data("kendoDropDownList");
        litcounty.dataSource.read({
            envId: localStorageService.get("userProfileData").EnvId,
            State: parentStatename

        });


    }

    


    function LSSCountryDropDownEditor(container, options) {       
        ddlCountryId = options.model.country_cd;
        $('<input id="lssCountry" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "CountryName",
                dataValueField: "CountryCode",
                change: function () {
                    loadState()
                },
                dataSource: {
                    transport: {
                        read: {
                            url: getCountriesListAPI,
                            data: {
                                envID: localStorageService.get("userProfileData").EnvId
                            }

                        }
                    }

                },             
            })        
    }


    function loadState(e) {
        InvalidState = false;
        var parentCountryId = $("#lssCountry").val();
        var child = $('#lssState').data().kendoDropDownList;
        child.enable(true);
        $("#lssState").val("").data("kendoDropDownList").text("");

        var State = $("#lssState").data("kendoDropDownList");
        State.dataSource.read({
            envID: localStorageService.get("userProfileData").EnvId,
            countryCode: parentCountryId
        });


    }
    function LSSStateDropDownEditor(container, options) {

        var Stateid = options.model.state;

        $('<input id="lssState" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "State",
                dataValueField: "StateId",
                autoBind: true,
                change: function () {
                    loadLssCountyDesc()
                    loadLitigationCountyDesc()
                },
                dataSource: {
                    transport: {
                        read: function (options) {
                            var ddlCountryId = $("#lssCountry").val();
                            $.ajax({
                                url: getStatesAPI,
                                data: {
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    countryCode: ddlCountryId
                                },

                                success: function (result) {
                                    result
                                    if (result !== null) {
                                        options.success(result);
                                    }
                                    else
                                        options.error(null);
                                },
                                error: function (result) {
                                    options.error(result);
                                }
                            });
                        }
                    }

                },
            });
    }

    //--------------- END - edit templates ----------------------

}]);