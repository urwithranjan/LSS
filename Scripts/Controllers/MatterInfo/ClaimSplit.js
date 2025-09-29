lssMvcApp.controllerProvider.register("ClaimSplitCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Claim Split");

        $scope.Labels = commonLssService.getCurrentLabels();

    var envId = localStorageService.get("userProfileData").EnvId;
    var matOccId = localStorageService.get("_matOccId");
    var matterId = localStorageService.get("_matterId");
    var claimInd = localStorageService.get("_claimInd");
    var empId = localStorageService.get("userProfileData").EmployeeId;
    var loadSearch = "L";
    var claimantLastName;
    var claimNumber;
    var isClaimSplitGridDirty = false;
  
    var panelBar = $("#claimntsearchpanelbar").kendoPanelBar().data("kendoPanelBar");

    $scope.searchBy;
    $scope.displayIf;
    $scope.firstTimeLoad;
    $scope.addClaimantRowData;//keep the data of selected claimant in claimant Grid.

        initialize();
        //First time load setting.
        function initialize() {
            $scope.firstTimeLoad = true;
            $scope.claimNumber = "";
            $scope.claimantLastName = "";
            $scope.addClaimantRowData = ""

            $scope.searchBy = "ClaimantName";
            $scope.displayIf = "Contains";

            $("#searchclaimant").val("");

            $("#claimantname").attr('checked', 'checked');
            $("#contains").attr('checked', 'checked');
            if (localStorageService.get("_ClaimSplitInd") === 'Y') {
                $('td:nth-child(2),th:nth-child(2)').hide();

            }

            document.getElementById('addClaimant').setAttribute('disabled', 'disabled');
            $("#addClaimant").css("opacity", "0.5");
           //load the Claimant grid data.
            Search('L');

        }

        //Create the another datasource to keep the transcation of the ClaimSplitGrid.
        $scope.claimSplitGridTrans = new kendo.data.DataSource({
            schema: {
                model: {
                    ClaimNumber: "ClaimNumber",
                    ClaimStatus: "ClaimStatus",
                    SplitPct: "SplitPct",
                    id: "OccurrenceID",
                    ClaimantID: "ClaimantID",
                    RowStatus: "RowStatus" //  A/AU  = Add , U = Update , D = Delete  Inital Value = ""
                }
            }
        });


        //Load the Claim Split Grid Data
        $scope.claimSplitGridOptions =
          {
              dataSource: {
                  type: "json",
                  transport:
                      {
                          read: {
                              url: getClaimantSplitAPI,
                              data: {
                                  envId: envId,
                                  occId: parseInt(matOccId),
                                  matterId: matterId,
                                  claimInd: claimInd
                              }
                          }
                      }
              },
              rowTemplate: kendo.template($("#rowTemplate").html()),
              sortable: false,
              pageable: false,
              selectable: false,
              scrollable: true,

              schema: {
                  model: {
                      id: "OccurrenceID",
                      fields: {
                          ClaimNumber: {
                              editable: false,
                              nullable: true
                          },
                          ClaimantName: {
                              editable: false,
                          },
                          ClaimStatus: {
                              editable: false
                          },
                          SplitPct: {
                              editable: true,
                          },
                          OccurrenceID: {
                              editable: false
                          },
                          ClaimantID: {
                              editable: false
                          }
                      }
                  }
              },
              dataBound: function (e) {
                  if (localStorageService.get("_ClaimSplitInd") === 'Y') {
                      $('td:nth-child(2),th:nth-child(2)').hide();

              }
              //Disable the Delete button for the Claimant that is add to the matter for first time
              $("#" + matOccId).kendoButton({ enable: false });
              $('#tdPrimarydelete').find('a').removeAttr('href');
              $("#" + matOccId).prop('disabled', true);
              $("#" + matOccId).removeClass("k-button k-button-icontext k-grid-delete");
              $("#" + matOccId).addClass("k-button k-button-icontext")
              $("#" + matOccId).addClass("k-state-disabled");

                  if ($scope.firstTimeLoad === true) {
                      //Push the data to ClaimSplitGridTrans which is the having the data of the ClaimantSplitGrid.
                      PushInitalDataToClaimSplitGridTrans(this);

                      //Add the change event to splitPct textbox
                      $("#claimantsplitgrid1 .k-grid-content").on("change", "input.k-textbox", splitPercantageOnChangeEvent);
                  }
                  $scope.firstTimeLoad = false;
              },
              columns:
                  [
                      {
                          field: "ClaimNumber",
                          title: $scope.Labels.ClaimSplitClaimNumber
                      },
                      {
                          field: "ClaimantName",
                          title: $scope.Labels.ClaimSplitClaimantName, minScreenWidth: mobileWidth
                      },
                      {
                          field: "ClaimStatus",
                          title: $scope.Labels.ClaimSplitClaimStatus
                      },
                      {
                          field: "SplitPct",
                          title: $scope.Labels.ClaimSplitPercentage
                      },
                      {
                          field: "OccurrenceID",
                          title: $scope.Labels.ClaimSplitOccurrenceID, minScreenWidth: mobileWidth
                      }
                       ,
                       {
                           field: "ClaimantID",
                           title: $scope.Labels.ClaimSplitClaimantID
                       },
                       {
                           command:
                             [{
                                 name: "delete",
                                 click: deleteClaimSplit
                             }]
                       }
                  ]

          };

        //Intial data push to dumy kendo datasource.
        function PushInitalDataToClaimSplitGridTrans(grid)//Inital data  pushed
        {
            grid.tbody.find('>tr').each(function () {
                var dataItem = grid.dataItem(this);
                var claimantObj;
                if (matOccId === dataItem.OccurrenceID.toString())
                    claimantObj = JSON.parse('{"ClaimNumber":"' + dataItem.ClaimNumber + '", "ClaimStatus": "' + dataItem.ClaimStatus + '", "SplitPct":"' + dataItem.SplitPct + '", "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":"A"}');
                else
                    claimantObj = JSON.parse('{"ClaimNumber":"' + dataItem.ClaimNumber + '", "ClaimStatus": "' + dataItem.ClaimStatus + '", "SplitPct":"' + dataItem.SplitPct + '", "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":""}');

                $scope.claimSplitGridTrans.pushCreate(claimantObj);
            });
        }

        //Function call on change of the value of split percentage value.
        function splitPercantageOnChangeEvent(e) //splitPct textbox change event
        {
            var grid = $("#claimantsplitgrid1").data("kendoGrid"),
             dataItem = grid.dataItem($(e.target).closest("tr"));

            //To check it is numeric if not than put it as 0 else round the Percentage to 2 decimal.
            if (e.target.value === "" || isNaN(e.target.value) === true) {
                e.target.value = 0;
            }
            else
                e.target.value = roundPercentage(e.target.value, 2)


            if (dataItem.SplitPct !== e.target.value) {

                $scope.claimSplitGridTrans.fetch(function () {
                    var data = $scope.claimSplitGridTrans.get(dataItem.OccurrenceID);
                    var claimantObj;
                    if (data.RowStatus === "A")
                        claimantObj = JSON.parse('{"ClaimNumber":"' + dataItem.ClaimNumber + '", "ClaimStatus": "", "SplitPct":' + e.target.value + ', "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":"AU"}');
                    else
                        claimantObj = JSON.parse('{"ClaimNumber":"' + dataItem.ClaimNumber + '", "ClaimStatus": "", "SplitPct":' + e.target.value + ', "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":"U"}');

                    $scope.claimSplitGridTrans.pushUpdate(claimantObj);
                })
            }
            isClaimSplitGridDirty = true;
        }


     

        //Laod the Claimant Grid data.
        function loadClaimantGrid() //Load Claimant Data
        {
           $("#claimantGrid").empty();

            var gridConfig = jQuery.extend({}, commonLssService.lssGridConfig('LSS Claim Split Grid Export', 'claimantGrid'));
            var claimantDataSource = new kendo.data.DataSource({                
                transport:
                    {
                        read: function (options) {
                            $scope.gridFilterData = [];
                            if (options.data.sort != undefined && options.data.sort.length != 0) {
                                sortColumn(options.data.sort);
                            }
                            if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                                filterColumn(options.data.filter.filters);
                            }
                        $.ajax({
                            url: searchClaimantAPI,
                            dataType: "json",
                            type: 'POST',
                            contentType: 'application/json; charset=utf-8',
                            data: JSON.stringify({
                                envId: envId,
                                claimantId: "0",
                                empId: empId,
                                claimSplitInd: claimInd,
                                claimantLastName: claimantLastName,
                                claimNumber: claimNumber,
                                loadSearch: loadSearch,
                                PageNumber: options.data.page,
                                TotalRecordToFetch: parseInt(options.data.pageSize),
                                sortOrder: $scope.sortOrderData,
                                GridFilter: $scope.gridFilterData
                            }),                            
                            cache: false,
                            success: function (result) {
                                options.success(result);
                            },
                            error: function (result) {
                            }
                        })
               
        },

                    },
                serverPaging: true,
                serverSorting: true,
                serverFiltering: true,
            //    batch: true,
                pageSize: gridConfig.pageable.pageSize,
                schema: {
                    model: {
                        id: "ClaimantID",
                        fields: {
                            chkbx: {
                                type: "boolean"
                            },
                            ClaimantID: {
                                editable: false,
                                nullable: true
                            },
                            ClaimantName: {
                                editable: false,
                                type: "string"
                            },
                            OccurrenceID: {
                                editable: false
                            },
                            OccurrenceDesc: {
                                editable: false,
                                type: "string"
                            }
                            ,
                            CustReferenceNo: {
                                editable: false
                            },
                            DateOfLoss: {
                                editable: false,
                                type: "date"
                            },
                            ClaimHandler: {
                                editable: false,
                                type: "string"
                            },
                                Total: { type: "number" }
                        }
                    }, total: function (response) {
                        if (response.length == 0)
                            return 0;
                        else
                            return response[0].Totalcount;
                    }
                }
               
            

            });
            $scope.GridSortData = [{
                key: "ClaimantID", Value: "bt.claimant_id"
            }, {
                key: "ClaimantName", Value: "claimant_name"
            }, {
                key: "OccurrenceID", Value: "occurrence_id"
            }, {
                key: "OccurrenceDesc", Value: "occurrence_desc"
            }, {
                key: "CustReferenceNo", Value: "bt.cust_reference_no"
            }, {
                key: "DateOfLoss", Value: "occurrence_dt"
            }, {
                key: "ClaimHandler", Value: "bt.claim_handler"
            }];
            $scope.sortOrderData = "";
            function sortColumn(sortData) {
                if (sortData.length != 0) {
                    for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                        if ($scope.GridSortData[i].key == sortData[0].field) {
                            $scope.value = $scope.GridSortData[i].Value;
                            break;
                        }
                    }
                    if ($scope.value == 'bt.cust_reference_no') {
                        $scope.sortOrderData = 'order by ' + 'b.cust_reference_no ' + sortData[0].dir;
                    }else if ($scope.value == 'bt.claim_handler') {
                        $scope.sortOrderData = 'order by ' + 'c.first_name ' + sortData[0].dir + ', c.last_name ' + sortData[0].dir;
                    } else {
                        $scope.sortOrderData = 'order by ' + $scope.value + ' ' + sortData[0].dir;
                    }
                }
            }
            function filterColumn(filterData) {
                $scope.gridFilterData = [];
                if (filterData.length != 0) {
                    for (var j = 0; j <= filterData.length - 1; j++) {
                        for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                            if ($scope.GridSortData[i].key == filterData[j].field) {
                                $scope.gridFilterData.push({ field: $scope.GridSortData[i].Value, operators: filterData[j].operator, value: filterData[j].value });

                            }
                        }
                    }
                }
            }

            gridConfig.dataSource = claimantDataSource;

            //gridConfig.groupable = true;

            gridConfig.columns = [
                  { template: '<input type="checkbox" id="#: OccurrenceID #" class="checkbox"></input>', width: 30 },
                  {
                      field: "ClaimantID",
                      title: $scope.Labels.ClaimSplitClaimantID,
                      width: "5%",
                      hidden: "true",
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"},
                      menu: false
                  },
                {
                    field: "ClaimantName",
                    title: $scope.Labels.ClaimSplitClaimantName,
                    width: "15%"
                },
                {
                    field: "OccurrenceID",
                    title: $scope.Labels.ClaimSplitOccurrenceID,
                    width: "15%",
                    hidden: "true",
                    attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"},
                    menu: false
                },
                {
                    field: "OccurrenceDesc",
                    title: $scope.Labels.ClaimSplitOccurrenceDesc,
                    width: "30%"
                },
                {
                    field: "CustReferenceNo",
                    title: $scope.Labels.ClaimSplitClaimNumber,
                    width: "6%"
                },
                 {
                     field: "DateOfLoss",
                     title: $scope.Labels.ClaimSplitDateOfLoss,
                     width: "9%",
                     template: "#= (DateOfLoss === null?' ':kendo.toString(kendo.parseDate(DateOfLoss), 'MM/dd/yyyy'))#",
                     filterable: false
                 },
                 {
                     field: "ClaimHandler",
                     title: $scope.Labels.ClaimSplitClaimRep,
                     width: "15%"
                 }];
            $scope.takeClaimGridData = function (data) {
                return {
                    envId: envId,
                    claimantId: "0",
                    empId: empId,
                    claimSplitInd: claimInd,
                    claimantLastName: claimantLastName,
                    claimNumber: claimNumber,
                    loadSearch: loadSearch,
                    PageNumber: "1",
                    TotalRecordToFetch: data.pageSize,


                };
            }

            var grid = $("#claimantGrid").kendoGrid(gridConfig).data("kendoGrid");

            grid.dataSource.read();

            grid.table.on("click", ".checkbox", selectRow);

            //$("#claimantGrid").kendoGrid({
            //    dataSource: claimantDataSource,
            //    selectable: false,
            //    scrollable: true,
            //    pageable: false,
            //    columns: [
            //      { template: '<input type="checkbox" id="#: OccurrenceID #" class="checkbox"></input>', width: 30 },
            //      {
            //          field: "ClaimantID",
            //          title: $scope.Labels.ClaimSplitClaimantID,
            //          //width: "30px",
            //          hidden: "true"
            //      },
            //    {
            //        field: "ClaimantName",
            //        title: $scope.Labels.ClaimSplitClaimantName,
            //        width: "120px"
            //    },
            //    {
            //        field: "OccurrenceID",
            //        title: $scope.Labels.ClaimSplitOccurrenceID,
            //        width: "120px",
            //        hidden: "true"
            //    },
            //    {
            //        field: "OccurrenceDesc",
            //        title: $scope.Labels.ClaimSplitOccurrenceDesc,
            //        width: "300px"
            //    },
            //    {
            //        field: "CustReferenceNo",
            //        title: $scope.Labels.ClaimSplitClaimNumber,
            //        width: "60px"
            //    },
            //     {
            //         field: "DateOfLoss",
            //         title: $scope.Labels.ClaimSplitDateOfLoss,
            //         width: "80px"
            //     },
            //     {
            //         field: "ClaimHandler",
            //         title: $scope.Labels.ClaimSplitClaimRep,
            //         width: "120px"
            //     }]

            //});

            //var grid = $("#claimantGrid").data("kendoGrid");
            //grid.table.on("click", ".checkbox", selectRow);

        }
        $scope.SearchCancel=function()
        {

        }
        //Call when check box is checked or unchecked in Claimant Grid.
        function selectRow() {
            var checked = this.checked,
                row = $(this).closest("tr"),
                grid = $("#claimantGrid").data("kendoGrid"),
                dataItem = grid.dataItem(row);

            if (checked === false) {
                $scope.addClaimantRowData = $scope.addClaimantRowData.replace('{"ClaimNumber":"' + dataItem.CustReferenceNo + '", "ClaimantName":"' + dataItem.ClaimantName + '", "ClaimStatus": "", "SplitPct":"0.00", "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":"A"}~', "");
            }
            else if (checked === true) {

                if ($scope.addClaimantRowData === "")
                    $scope.addClaimantRowData = '{"ClaimNumber":"' + dataItem.CustReferenceNo + '", "ClaimantName":"' + dataItem.ClaimantName + '", "ClaimStatus": "", "SplitPct":"0.00", "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":"A"}~';
                else
                    $scope.addClaimantRowData = $scope.addClaimantRowData + '{"ClaimNumber":"' + dataItem.CustReferenceNo + '", "ClaimantName":"' + dataItem.ClaimantName + '", "ClaimStatus": "", "SplitPct":"0.00", "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":"A"}~';
            }

            if ($scope.addClaimantRowData == "") {
                document.getElementById('addClaimant').setAttribute('disabled', 'disabled');
                $("#addClaimant").css("opacity", "0.5");
            } else {
                document.getElementById('addClaimant').removeAttribute('disabled');
                $("#addClaimant").css("opacity", "1");
            }

        };

        //Function call on when Search By section radio button is selected
        $scope.searchByRadio = function (e) {
            $scope.searchBy = e;
        };

        //Function call on when diaplay If section  radio button is selected
        $scope.displayIfRadio = function (e) {
            $scope.displayIf = e;
        };

        function Search(loadsearch) {
            var strSearchfor = "";
            loadSearch = loadsearch;

            if ($scope.displayIf === "BeginsWith")
                strSearchfor = $("#searchclaimant").val() + "%";
            else if ($scope.displayIf === "Contains")
                strSearchfor = "%" + $("#searchclaimant").val() + "%";

            if ($scope.searchBy === "ClaimantNumber") {
                claimNumber = strSearchfor;
                claimantLastName = "";
            }
            else if ($scope.searchBy === "ClaimantName") {
                claimNumber = "-1";
                claimantLastName = strSearchfor;
            }

            loadClaimantGrid();

        }

        //Search Button Click
        $scope.SearchClaimaintGrid = function () {
            Search('S');
        };

        //Add Claimant
        $scope.addClaimant = function () {
            
            //LSS-7082
            var newClaimno = $("#txtClaimNumber").val();
            newClaimno = $.trim(newClaimno);
            if (newClaimno.length > 0) {
                var addeClaimantAPIUrl = addClaimantsAPI;
                $.ajax({
                    url: addeClaimantAPIUrl,
                    data: {
                        envId: envId,
                        matterId: matterId,
                        claimNumber: newClaimno,
                        empId: empId
                    },
                    async: false,
                    success: function (occrid) {
                        $("#txtClaimNumber").val("");
                       // showLssNotification('', $scope.Labels.ClaimSplitSaveSucessfully, 'success');
                        var clmObject = JSON.parse('{"ClaimNumber":"' + newClaimno + '", "ClaimStatus": "", "ClaimantID":0, "ClaimantName":"", "OccurrenceID":' + occrid + ',  "RowStatus":"A", "SplitPct":0.00}');
                        $scope.claimSplitGridTrans.fetch(function () {
                            var gridd = $("#claimantsplitgrid1").data("kendoGrid");
                            var dataItem = $scope.claimSplitGridTrans.get(clmObject.OccurrenceID);
                            if (dataItem === undefined) {
                                gridd.dataSource.pushCreate(clmObject);
                                $scope.claimSplitGridTrans.pushCreate(clmObject);
                            }
                            else {
                                if (alreadyExistsClaimant === "")
                                    alreadyExistsClaimant = clmObject.ClaimNumber;
                                else
                                    alreadyExistsClaimant = alreadyExistsClaimant + ',' + clmObject.ClaimNumber;
                            }
                            $scope.addClaimantRowData = "";
                            document.getElementById('addClaimant').setAttribute('disabled', 'disabled');
                            $("#addClaimant").css("opacity", "0.5");
                            isClaimSplitGridDirty = true;
                        })

                    }
                        , error: function () {
                            showLssNotification('', $scope.Labels.ClaimSplitSaveError, 'Error');
                            // bootbox.dialog({ message: $scope.Labels.ClaimSplitSaveError, title: "Info" });
                        }
                });
            }
            else {
                if ($scope.addClaimantRowData === "")
                    return;

                var grid = $("#claimantsplitgrid1").data("kendoGrid");
                var ClaimantData = $scope.addClaimantRowData.split('~');
                var alreadyExistsClaimant = "";

                if (ClaimantData.length >= 2) {

                    for (i = 0; i < ClaimantData.length - 1; i++) {
                        var claimantObj = JSON.parse(ClaimantData[i]);

                        $scope.claimSplitGridTrans.fetch(function () {
                            var dataItem = $scope.claimSplitGridTrans.get(claimantObj.OccurrenceID);
                            if (dataItem === undefined) {
                                grid.dataSource.pushCreate(claimantObj);
                                $scope.claimSplitGridTrans.pushCreate(claimantObj);
                            }
                            else {
                                if (alreadyExistsClaimant === "")
                                    alreadyExistsClaimant = claimantObj.ClaimNumber;
                                else
                                    alreadyExistsClaimant = alreadyExistsClaimant + ',' + claimantObj.ClaimNumber;
                            }
                        })
                        //Uncheck the checkbox.
                        $("#claimantGrid #" + claimantObj.OccurrenceID + ":input:checkbox").prop('checked', false);
                    }

                }
                if (alreadyExistsClaimant !== "") {
                    var message = $scope.Labels.ClaimSplitAlready1 + alreadyExistsClaimant + $scope.Labels.ClaimSplitAlready2;
                    bootbox.dialog({ message: message, title: "Alert" });
                }

                $scope.addClaimantRowData = "";
                document.getElementById('addClaimant').setAttribute('disabled', 'disabled');
                $("#addClaimant").css("opacity", "0.5");
                isClaimSplitGridDirty = true;
            }
        };

        //Delete Claimant from Claim split grid.
        function deleteClaimSplit(e) {
            var uid = $(e.target).closest("[data-uid]").data("uid")

            var dataItem = ($("#claimantsplitgrid1").data("kendoGrid").dataSource).getByUid(uid);
            $("#claimantsplitgrid1").data("kendoGrid").dataSource.remove(dataItem);

            var claimantObj = JSON.parse('{"ClaimNumber":"' + dataItem.ClaimNumber + '", "ClaimStatus": "", "SplitPct":' + dataItem.SplitPct + ', "OccurrenceID":' + dataItem.OccurrenceID + ', "ClaimantID":' + dataItem.ClaimantID + ',"RowStatus":"D"}');

            $scope.claimSplitGridTrans.fetch(function () {

                var dataItem = $scope.claimSplitGridTrans.get(claimantObj.OccurrenceID);

                if (dataItem.RowStatus !== "AU" && dataItem.RowStatus !== "A")
                    $scope.claimSplitGridTrans.pushUpdate(claimantObj);
                else
                    $scope.claimSplitGridTrans.pushDestroy(claimantObj);//remove the data from the datasource which is not save in the data.
            });

            isClaimSplitGridDirty = true;
        }
        $('#searchclaimant').keypress(function (event) {
            if (event.keyCode == 13) {
                event.preventDefault();
                $scope.SearchClaimaintGrid();
            }
        });
    //Save Button.
    $scope.SaveClaimSplit = function () {
        var saveClaimantAPIUrl = saveClaimantAPI;
        localStorageService.add('saveflag', 'Y');
            $scope.claimSplitGridTrans.fetch(function () {
                if (percantageSum(this.data()) !== 100) {

                    //bootbox.dialog({ message: $scope.Labels.ClaimSplitTotalPercentage, title: "Info" });
                    showLssNotification("", $scope.Labels.ClaimSplitTotalPercentage, 'warning');
                    return;
                }
                if (isClaimSplitGridDirty === true) {

                    var claimSplitGridData = JSON.stringify(this.data());

                    $.ajax({
                        url: saveClaimantAPIUrl,
                        data: {
                            envId: envId,
                            matterId: matterId,
                            claimSplitInd: claimInd,
                            empId: empId,
                            matterClaimantSplit: claimSplitGridData
                        },
                        async: false,
                        success: function (xhr, status) {
                            $scope.firstTimeLoad = true;
                            $scope.claimSplitGridTrans.read();
                            showLssNotification('', $scope.Labels.ClaimSplitSaveSucessfully, 'success');
                           // bootbox.dialog({ message: $scope.Labels.ClaimSplitSaveSucessfully, title: "Info" });

                            var grid1 = $("#claimantsplitgrid1").data("kendoGrid")
                            grid1.dataSource.read();
                            isClaimSplitGridDirty = false;

                        }
                        , error: function () {
                            showLssNotification('', $scope.Labels.ClaimSplitSaveError, 'Error');
                           // bootbox.dialog({ message: $scope.Labels.ClaimSplitSaveError, title: "Info" });
                        }
                    });
                }

            });

        };

        //Cancel Button
        $scope.CancelClaimSplit = function () {
            $(".vwpanel").find(".vwpanel-close").trigger("click");
        };

        //Sum the Split Percentage of Claim split grid.
        function percantageSum(data) {
            var pctSum = 0;
            for (var i = 0; i < data.length; i++) {
                if (data[i].RowStatus !== "D")
                    pctSum = pctSum + Number(data[i].SplitPct);
            }
            return roundPercentage(pctSum, 1);
        }

        //round the Split percentage to 2 decimal places.
        function roundPercentage(value, decimals) {
            decimals = decimals || 0;
            return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
        }

        //LSS-7082
        $scope.OnClaimTextKeyPress = function (e) {
            var count = $("#txtClaimNumber").val();
            if (count.length > 0) {
                document.getElementById('addClaimant').removeAttribute('disabled');
                $("#addClaimant").css("opacity", "1");
            }
            else {
                document.getElementById('addClaimant').setAttribute('disabled', 'disabled');
                $("#addClaimant").css("opacity", "0.5");
            }
        }
    });

}]);